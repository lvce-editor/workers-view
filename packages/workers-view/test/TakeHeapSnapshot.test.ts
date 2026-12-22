import { afterEach, expect, jest, test } from '@jest/globals'
import { PlatformType } from '@lvce-editor/constants'
import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { WorkersState } from '../src/parts/WorkersState/WorkersState.ts'
import { takeHeapSnapshot } from '../src/parts/TakeHeapSnapshot/TakeHeapSnapshot.ts'

const worker = { id: 'worker-1', memory: null, name: 'Worker', runtimeName: 'Worker [1]' }
const progressId = 'workers-view.heap-snapshot.worker-1'
const state: WorkersState = {
  domRendered: false,
  error: undefined,
  errorHeight: 30,
  hasFocus: false,
  headerHeight: 23,
  height: 100,
  loaded: true,
  platform: PlatformType.Electron,
  rowHeight: 22,
  scrollTop: 0,
  selectedWorkerId: undefined,
  sortColumn: undefined,
  sortDirection: undefined,
  uid: 1,
  visibleWorkers: [],
  width: 100,
  workers: [worker],
  x: 0,
  y: 0,
}

const ports: MessagePort[] = []
afterEach(() => {
  for (const port of ports) port.close()
  ports.length = 0
})

test('takes a snapshot of the selected worker and opens the returned URI', async () => {
  const takeSnapshot = jest.fn<(...args: readonly unknown[]) => Promise<string>>(async () => 'file:///worker.heapsnapshot')
  const getWindowId = jest.fn<(...args: readonly unknown[]) => Promise<number>>(async () => 7)
  const openUri = jest.fn<(...args: readonly unknown[]) => Promise<void>>(async () => {})
  const send = jest.fn(async (port: MessagePort, _command: string, _rpcId: number) => {
    ports.push(port)
    await PlainMessagePortRpc.create({ commandMap: { 'ElectronDeveloper.takeWorkerHeapSnapshot': takeSnapshot }, messagePort: port })
  })
  const rendererWorker = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId': getWindowId,
    'Main.openUri': openUri,
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess': send,
    'StatusBar.hideProgress': () => {},
    'StatusBar.showProgress': () => {},
  })
  await takeHeapSnapshot(state, worker.id)
  expect(send).toHaveBeenCalledWith(expect.any(MessagePort), 'HandleElectronMessagePort.handleElectronMessagePort', 0)
  expect(takeSnapshot).toHaveBeenCalledWith(7, worker.name)
  expect(openUri).toHaveBeenCalledWith('file:///worker.heapsnapshot')
  const commands = rendererWorker.invocations.map(([command]) => command)
  expect(commands[0]).toBe('StatusBar.showProgress')
  expect(commands.at(-1)).toBe('StatusBar.hideProgress')
  expect(commands.indexOf('Main.openUri')).toBeLessThan(commands.indexOf('StatusBar.hideProgress'))
  expect(rendererWorker.invocations[0]).toStrictEqual(['StatusBar.showProgress', progressId, 'Taking Heap Snapshot of Worker'])
  expect(rendererWorker.invocations.at(-1)).toStrictEqual(['StatusBar.hideProgress', progressId])
})

test('shows the status bar spinner while the snapshot is in progress', async () => {
  const snapshotStarted = Promise.withResolvers<void>()
  const finishSnapshot = Promise.withResolvers<string>()
  const showProgress = jest.fn()
  const hideProgress = jest.fn()
  RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId': () => 7,
    'Main.openUri': () => {},
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess': async (port: MessagePort) => {
      ports.push(port)
      await PlainMessagePortRpc.create({
        commandMap: {
          'ElectronDeveloper.takeWorkerHeapSnapshot': () => {
            snapshotStarted.resolve()
            return finishSnapshot.promise
          },
        },
        messagePort: port,
      })
    },
    'StatusBar.hideProgress': hideProgress,
    'StatusBar.showProgress': showProgress,
  })
  const pending = takeHeapSnapshot(state, worker.id)
  await snapshotStarted.promise
  expect(showProgress).toHaveBeenCalledWith(progressId, 'Taking Heap Snapshot of Worker')
  expect(hideProgress).not.toHaveBeenCalled()
  finishSnapshot.resolve('file:///worker.heapsnapshot')
  await pending
  expect(hideProgress).toHaveBeenCalledWith(progressId)
})

test('still takes the snapshot when the status bar cannot show progress', async () => {
  const openUri = jest.fn()
  RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId': () => 7,
    'Main.openUri': openUri,
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess': async (port: MessagePort) => {
      ports.push(port)
      await PlainMessagePortRpc.create({
        commandMap: { 'ElectronDeveloper.takeWorkerHeapSnapshot': () => 'file:///worker.heapsnapshot' },
        messagePort: port,
      })
    },
    'StatusBar.hideProgress': () => {
      throw new Error('module StatusBar not found')
    },
    'StatusBar.showProgress': () => {
      throw new Error('module StatusBar not found')
    },
  })
  await expect(takeHeapSnapshot(state, worker.id)).resolves.toBe(state)
  expect(openUri).toHaveBeenCalledWith('file:///worker.heapsnapshot')
})

const unsupportedState: WorkersState = { ...state, platform: PlatformType.Web }
const staleState: WorkersState = { ...state, workers: [] }

test.each<[string, Readonly<WorkersState>, string]>([
  ['stale worker', staleState, worker.id],
  ['synthetic worker', { ...state, workers: [{ ...worker, synthetic: true }] }, worker.id],
  ['unsupported platform', unsupportedState, worker.id],
])('does not start a snapshot for a %s', async (_name, currentState, workerId) => {
  const rendererWorker = RendererWorker.registerMockRpc({})
  await expect(takeHeapSnapshot(currentState, workerId)).resolves.toBe(currentState)
  expect(rendererWorker.invocations).toStrictEqual([])
})

test('propagates backend failure and closes the snapshot connection', async () => {
  let closed: Promise<void> | undefined
  const openUri = jest.fn()
  const hideProgress = jest.fn()
  RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId': () => 7,
    'Main.openUri': openUri,
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess': async (port: MessagePort) => {
      ports.push(port)
      closed = new Promise((resolve) => port.addEventListener('close', () => resolve(), { once: true }))
      await PlainMessagePortRpc.create({
        commandMap: {
          'ElectronDeveloper.takeWorkerHeapSnapshot': () => {
            throw new Error('Worker not found')
          },
        },
        messagePort: port,
      })
    },
    'StatusBar.hideProgress': hideProgress,
    'StatusBar.showProgress': () => {},
  })
  await expect(takeHeapSnapshot(state, worker.id)).rejects.toThrow('Worker not found')
  await closed
  expect(openUri).not.toHaveBeenCalled()
  expect(hideProgress).toHaveBeenCalledWith(progressId)
})
