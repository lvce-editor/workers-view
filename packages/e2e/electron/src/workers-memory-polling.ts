import type { ElectronApplication, expect as PlaywrightExpect, Page } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

interface DebuggerCounts {
  attach: number
  detach: number
  evaluate: number
  heap: number
  traceEnd: number
  traceStart: number
}

interface ElectronTestContext {
  readonly electronApp: ElectronApplication
  readonly expect: typeof PlaywrightExpect
  readonly page: Page
}

interface HeapSnapshot {
  readonly nodes: readonly number[]
  readonly snapshot: { readonly meta: { readonly node_fields: readonly string[] } }
}

export const name = 'workers-memory-polling'

// Linked builds are served from their local path instead of the packaged assets.
const linkedBuildUrlMarker = '/remote/'

// A measured value, for example "12.5 MiB".
const memoryPattern = /\d [KM]iB/

const readHeapSnapshots = async (downloads: string): Promise<readonly string[]> => {
  const fileNames = await readdir(downloads)
  return fileNames.filter((fileName) => fileName.endsWith('.heapsnapshot'))
}

const readHeapSnapshot = async (path: string): Promise<HeapSnapshot> => {
  const content = await readFile(path, 'utf8')
  return JSON.parse(content) as HeapSnapshot
}

export const test = async ({ electronApp, expect, page }: ElectronTestContext): Promise<void> => {
  const downloads = await mkdtemp(join(tmpdir(), 'workers-view-heap-snapshot-'))
  try {
    await electronApp.evaluate(({ app }, path) => app.setPath('downloads', path), downloads)
    // eslint-disable-next-line e2e/require-await -- Page.setDefaultTimeout is synchronous and returns void
    page.setDefaultTimeout(15_000)
    const workbench = page.locator('#Workbench')
    await expect(workbench).toBeVisible({ timeout: 60_000 })
    await electronApp.evaluate(({ BrowserWindow }) => {
      const [window] = BrowserWindow.getAllWindows()
      const debuggerApi = window.webContents.debugger
      const original = debuggerApi.sendCommand.bind(debuggerApi)
      const counts = { attach: 0, detach: 0, evaluate: 0, heap: 0, traceEnd: 0, traceStart: 0 }
      const countedMethods: Readonly<Record<string, keyof typeof counts | undefined>> = {
        'Runtime.evaluate': 'evaluate',
        'Runtime.getHeapUsage': 'heap',
        'Target.attachToTarget': 'attach',
        'Target.detachFromTarget': 'detach',
        'Tracing.end': 'traceEnd',
        'Tracing.start': 'traceStart',
      }
      Object.assign(globalThis, { workerMemoryCounts: counts })
      debuggerApi.sendCommand = async (method: string, ...args: [object?, string?]): Promise<unknown> => {
        const key = countedMethods[method]
        if (key) {
          counts[key]++
        }
        return original(method, ...args)
      }
    })
    const getCounts = async (): Promise<DebuggerCounts> => {
      return electronApp.evaluate(() => ({ ...(globalThis as unknown as { workerMemoryCounts: DebuggerCounts }).workerMemoryCounts }))
    }
    const getHeapCount = async (): Promise<number> => {
      const { heap } = await getCounts()
      return heap
    }
    const getEvaluateCount = async (): Promise<number> => {
      const { evaluate } = await getCounts()
      return evaluate
    }
    const isDebuggerAttached = async (): Promise<boolean> => {
      return electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.debugger.isAttached())
    }
    const workersView = page.locator('.WorkersView')
    const open = async (): Promise<void> => {
      await page.getByRole('menuitem', { exact: true, name: 'View' }).click()
      await page.getByRole('menuitem', { exact: true, name: 'Command Palette' }).click()
      const input = page.locator('[name="QuickPickInput"]')
      await expect(input).toBeVisible()
      await input.fill('>Developer: Open Workers View')
      const option = page.getByRole('option', { exact: true, name: 'Developer: Open Workers View' })
      await expect(option).toBeVisible()
      await input.press('Enter')
      await expect(workersView).toBeVisible()
      await expect(workersView).toContainText(memoryPattern)
    }
    const close = async (): Promise<void> => {
      const tab = page.locator('.MainTab').filter({ hasText: 'Workers' })
      await tab.hover()
      await tab.locator('.EditorTabCloseButton').click()
      await expect(workersView).toHaveCount(0)
      await expect.poll(isDebuggerAttached).toBe(false)
    }

    await open()
    // The downloaded application must run this repository's linked build, not its bundled Workers view.
    const workersViewWorkerUrls = page
      .workers()
      .map((worker) => worker.url())
      .filter((url) => url.endsWith('/workersViewMain.js'))
    assert.ok(
      workersViewWorkerUrls.some((url) => url.includes(linkedBuildUrlMarker)),
      `Expected the linked Workers view build, got ${JSON.stringify(workersViewWorkerUrls)}`,
    )
    // Wait for at least three complete batches, including the first load.
    await expect
      .poll(async () => {
        const value = await getCounts()
        return value.heap >= value.evaluate * 3 && value.evaluate > 0
      })
      .toBe(true)
    const first = await getCounts()
    await expect.poll(getHeapCount).toBeGreaterThan(first.heap + first.evaluate)
    const repeated = await getCounts()
    assert.equal(repeated.evaluate, first.evaluate, 'unchanged workers must not have their names reevaluated')
    assert.equal(repeated.attach, first.attach, 'polling must reuse existing debugger sessions')
    assert.equal(repeated.detach, 0, 'polling must not detach debugger sessions')
    await expect.poll(getHeapCount).toBeGreaterThan(repeated.heap)
    assert.equal(await getEvaluateCount(), first.evaluate, 'automatic refresh must also reuse cached names')
    assert.equal(repeated.traceStart, first.traceStart, 'steady CPU polling must not start more traces')
    assert.equal(repeated.traceEnd, repeated.traceStart, 'discovery trace must have ended')
    const cpuColumn = page.getByRole('button', { exact: true, name: 'CPU (%)' })
    await expect(cpuColumn).toHaveCount(0)
    const firstWorkerRowCells = page.locator('.WorkersViewWorkerRow').nth(0).locator('.WorkersViewWorkerCell')
    await expect(firstWorkerRowCells).toHaveCount(2)
    await close()
    const closed = await getCounts()
    // Observe more than one polling interval to detect a leaked update timer.
    // eslint-disable-next-line sonarjs/no-fixed-wait-in-tests -- the absence of polling can only be observed over time.
    await page.waitForTimeout(1500)
    assert.deepEqual(await getCounts(), closed)
    await open()
    await expect.poll(getEvaluateCount).toBeGreaterThan(closed.evaluate)
    await close()
    await open()
    const workerViewRow = page.locator('.WorkersViewWorkerRow').filter({ hasText: 'Workers View Worker' })
    await expect(workerViewRow).toBeVisible()
    await workerViewRow.click({ button: 'right' })
    const takeHeapSnapshot = page.getByRole('menuitem', { exact: true, name: 'Take Heap Snapshot' })
    await expect(takeHeapSnapshot).toBeVisible()
    await takeHeapSnapshot.click()
    const heapSnapshotTab = page.locator('.MainTabSelected[title$=".heapsnapshot"]')
    await expect(heapSnapshotTab).toBeVisible({ timeout: 60_000 })
    const snapshots = await readHeapSnapshots(downloads)
    assert.equal(snapshots.length, 1)
    const snapshot = await readHeapSnapshot(join(downloads, snapshots[0]))
    assert.ok(snapshot.snapshot.meta.node_fields.includes('name'))
    assert.ok(snapshot.nodes.length > 0)
  } finally {
    await rm(downloads, { force: true, recursive: true })
  }
}
