import { afterEach, expect, jest, test } from '@jest/globals'
import { PlatformType } from '@lvce-editor/constants'
import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { WorkersState } from '../src/parts/WorkersState/WorkersState.ts'
import { takeHeapSnapshot } from '../src/parts/TakeHeapSnapshot/TakeHeapSnapshot.ts'

const worker = { id: 'worker-1', memory: null, name: 'Worker', runtimeName: 'Worker [1]' }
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
  RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId': getWindowId,
    'Main.openUri': openUri,
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess': send,
  })
  await takeHeapSnapshot(state, worker.id)
  expect(send).toHaveBeenCalledWith(expect.any(MessagePort), 'HandleElectronMessagePort.handleElectronMessagePort', 0)
  expect(takeSnapshot).toHaveBeenCalledWith(7, worker.name)
  expect(openUri).toHaveBeenCalledWith('file:///worker.heapsnapshot')
})

const unsupportedState: WorkersState = { ...state, platform: PlatformType.Web }
const staleState: WorkersState = { ...state, workers: [] }

test.each<[string, Readonly<WorkersState>, string]>([
  ['stale worker', staleState, worker.id],
  ['synthetic worker', { ...state, workers: [{ ...worker, synthetic: true }] }, worker.id],
  ['unsupported platform', unsupportedState, worker.id],
])('does not start a snapshot for a %s', async (_name, currentState, workerId) => {
  await expect(takeHeapSnapshot(currentState, workerId)).resolves.toBe(currentState)
})

test('propagates backend failure and closes the snapshot connection', async () => {
  let closed: Promise<void> | undefined
  const openUri = jest.fn()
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
  })
  await expect(takeHeapSnapshot(state, worker.id)).rejects.toThrow('Worker not found')
  await closed
  expect(openUri).not.toHaveBeenCalled()
})
