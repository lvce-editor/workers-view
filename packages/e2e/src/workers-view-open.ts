import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'workers-view-open'

export const test: Test = async ({ Command, expect, KeyBoard, Main, WorkersView }) => {
  await WorkersView.open()

  const view = WorkersView.root()
  const heading = WorkersView.heading()
  const nameHeader = WorkersView.nameHeader()
  const table = view.locator('.WorkersViewTable')
  await expect(view).toBeVisible()
  await expect(heading).toHaveCount(0)
  await expect(table).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const components = await Command.execute<readonly { readonly moduleId: string; readonly uid: number }[]>('ComponentState.getComponents')
  const workersComponent = components.find((component) => component.moduleId === 'Workers')
  if (!workersComponent) {
    throw new Error('Expected Workers component to exist')
  }
  const tableInContainer = view.locator('.WorkersViewTableContainer > .WorkersViewTable')
  await expect(tableInContainer).toHaveCount(1)
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
  await expect(WorkersView.nameHeaderButton()).toHaveText('Name')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify the real Name header control toggles sorting.
  await WorkersView.nameHeaderButton().click()
  await expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Verify a repeated real header click reverses the sort.
  await WorkersView.nameHeaderButton().click()
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
  await Command.execute('Viewlet.focusSelector', workersComponent.uid, '.WorkersViewTableHeaderButton')
  await KeyBoard.press('Enter')
  await expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
  await KeyBoard.press('Space')
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
  await WorkersView.refresh()
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')

  const workers = Array.from({ length: 40 }, (_, index) => ({
    cpu: [72.5, 0][index] ?? null,
    id: String(index),
    memory: index,
    ...(index === 0 && { memoryTrend: { bytesPerSecond: 2100, direction: 'growing' as const } }),
    name: `Worker ${index}`,
    runtimeName: `Worker ${index}`,
  }))
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const geometry = await Command.execute<{ readonly x: number; readonly y: number }>('ComponentState.getState', workersComponent.uid)
  const workersState = {
    error: undefined,
    hasFocus: false,
    height: 120,
    loaded: true,
    platform: 2,
    scrollTop: 0,
    sortColumn: undefined,
    sortDirection: undefined,
    uid: workersComponent.uid,
    width: 800,
    workers,
    x: geometry.x,
    y: geometry.y,
  }
  await Command.execute('Workers.setComponentState', workersState)
  const workerRows = table.locator('.WorkersViewWorkerRow')
  const firstWorkerRow = workerRows.nth(0)
  const firstWorkerTrend = firstWorkerRow.locator('.WorkersViewMemoryTrendGrowing')
  await expect(workerRows).toHaveCount(40)
  await expect(firstWorkerTrend).toHaveText('↑ 2.1 kB/s')
  const visibleHeaders = table.locator('.WorkersViewTableHeaderCell')
  const firstWorkerCells = firstWorkerRow.locator('.WorkersViewWorkerCell')
  await expect(visibleHeaders).toHaveCount(2)
  await expect(firstWorkerCells).toHaveCount(2)
  await WorkersView.resize(800, 120)

  const memoryHeader = visibleHeaders.nth(1)
  const secondWorkerRow = workerRows.nth(1)
  const finalWorkerRow = workerRows.nth(39)
  await Command.execute('Viewlet.focusSelector', workersComponent.uid, '[data-sort-column="memory"]')
  await KeyBoard.press('Enter')
  await expect(memoryHeader).toHaveAttribute('aria-sort', 'descending')
  await expect(firstWorkerRow).toHaveAttribute('data-worker-id', '39')
  await expect(secondWorkerRow).toHaveAttribute('data-worker-id', '38')
  await expect(finalWorkerRow).toHaveAttribute('data-worker-id', '0')

  await Command.execute('Workers.setComponentState', workersState)
  await expect(heading).toHaveCount(0)
  await expect(table).toBeVisible()
  const firstChangedWorker = workers.at(0)
  const otherChangedWorkers = workers.slice(1)
  const changedWorkers = firstChangedWorker ? [{ ...firstChangedWorker, name: 'Updated Worker' }, ...otherChangedWorkers] : []
  await Command.execute('Workers.setComponentState', { ...workersState, workers: changedWorkers })
  await expect(firstWorkerRow).toContainText('Updated Worker')
  await expect(heading).toHaveCount(0)
  await expect(table).toBeVisible()
  await WorkersView.resize(800, 800)

  await Main.closeActiveEditor()
  await WorkersView.open()
  await expect(WorkersView.root()).toBeVisible()
  await expect(heading).toHaveCount(0)
  await expect(table).toBeVisible()
  await WorkersView.setError(new Error('Workers view e2e error'))
  const alert = WorkersView.error()
  await expect(alert).toHaveText('Workers view e2e error')
  await WorkersView.autoRefresh()
  await expect(alert).toHaveText('Workers view e2e error')
  await WorkersView.refresh()
  await expect(alert).toHaveCount(0)
  await expect(table).toBeVisible()
}
