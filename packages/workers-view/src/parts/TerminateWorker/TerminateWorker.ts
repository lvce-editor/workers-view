import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as RefreshWorkers from '../RefreshWorkers/RefreshWorkers.ts'
import * as RendererProcess from '../RendererProcess/RendererProcess.ts'

export const terminateWorker = async (state: WorkersState, workerId: string): Promise<WorkersState> => {
  const { workers } = state
  if (workers.every((worker) => worker.id !== workerId || worker.synthetic)) {
    return state
  }
  await RendererProcess.invoke('Workers.terminate', workerId)
  // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs via wrapCommand; refresh() re-reads the latest registry state after its own await
  return RefreshWorkers.refresh({ ...state, selectedWorkerId: undefined })
}
