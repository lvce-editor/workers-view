import { beforeEach, expect, jest, test } from '@jest/globals'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import { terminateWorker } from '../src/parts/TerminateWorker/TerminateWorker.ts'

const worker = { id: 'worker-1', memory: null, name: 'Worker', runtimeName: 'Worker' }
const state = {
  domRendered: false,
  error: undefined,
  errorHeight: 30,
  hasFocus: false,
  headerHeight: 23,
  height: 100,
  loaded: true,
  platform: 1,
  rowHeight: 22,
  scrollTop: 0,
  selectedWorkerId: 'worker-1',
  sortColumn: undefined,
  sortDirection: undefined,
  uid: 1,
  visibleWorkers: [],
  width: 100,
  workers: [worker],
  x: 0,
  y: 0,
}

const terminate = jest.fn()
const getWorkers = jest.fn(() => [])

beforeEach(() => {
  jest.clearAllMocks()
  RendererProcess.set(createMockRpc({ commandMap: { 'Workers.getWorkers': getWorkers, 'Workers.terminate': terminate } }))
})

test('terminates the exact worker id and refreshes the list', async () => {
  const result = await terminateWorker(state, worker.id)
  expect(terminate).toHaveBeenCalledWith(worker.id)
  expect(getWorkers).toHaveBeenCalled()
  expect(result).toMatchObject({ selectedWorkerId: undefined, workers: [] })
})

test('ignores a stale worker id without invoking the registry', async () => {
  const result = await terminateWorker(state, 'missing')
  expect(terminate).not.toHaveBeenCalled()
  expect(result).toBe(state)
})

test('ignores synthetic group rows', async () => {
  const result = await terminateWorker({ ...state, workers: [{ ...worker, synthetic: true }] }, worker.id)
  expect(terminate).not.toHaveBeenCalled()
  expect(result).toMatchObject({ workers: [{ synthetic: true }] })
})
