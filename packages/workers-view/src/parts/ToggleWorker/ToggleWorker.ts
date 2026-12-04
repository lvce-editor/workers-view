import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetVisibleWorkers from '../GetVisibleWorkers/GetVisibleWorkers.ts'

export const toggleWorker = (state: WorkersState, workerId: string): WorkersState => {
  const { collapsedWorkerIds = [], workers } = state
  const workerExists = workers.some((worker) => worker.id === workerId)
  if (!workerExists || workers.every((worker) => worker.parentId !== workerId)) return state
  const nextCollapsedWorkerIds = collapsedWorkerIds.includes(workerId)
    ? collapsedWorkerIds.filter((id) => id !== workerId)
    : [...collapsedWorkerIds, workerId]
  return {
    ...state,
    collapsedWorkerIds: nextCollapsedWorkerIds,
    hasFocus: true,
    selectedWorkerId: workerId,
    visibleWorkers: GetVisibleWorkers.getVisibleWorkers(workers, nextCollapsedWorkerIds),
  }
}
