import type { TrackedWorker, WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetVisibleWorkers from '../GetVisibleWorkers/GetVisibleWorkers.ts'
import * as Refresh from '../Refresh/Refresh.ts'
import * as RendererProcess from '../RendererProcess/RendererProcess.ts'
import * as SortWorkers from '../SortWorkers/SortWorkers.ts'
import * as WorkerMemory from '../WorkerMemory/WorkerMemory.ts'
import { viewLifetime } from '../WorkersState/WorkersState.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

export const refresh = async (state: WorkersState): Promise<WorkersState> => {
  const { uid } = state
  const signal = state[viewLifetime]?.signal
  if (signal?.aborted) return state
  const refreshedState = await Refresh.refresh(state, {
    getMemoryUsages: () =>
      signal?.aborted ? Promise.resolve(Object.create(null) as Record<string, { readonly usedSize: number }>) : WorkerMemory.getMemoryUsages(uid),
    getShowMemoryUsageTrend: async () => (await RendererProcess.invoke('Preferences.get', 'workers.memoryUsageTrend.enabled')) === true,
    getWorkers: () => RendererProcess.invoke<readonly TrackedWorker[]>('Workers.getWorkers'),
    now: Date.now,
  })
  if (signal?.aborted) return state
  // The view can be disposed while refreshing, in which case the registry has no entry for uid.
  const latestState = WorkersStates.find(uid)?.newState || state
  const { selectedWorkerId, sortColumn, sortDirection } = latestState
  const selectedWorkerExists = refreshedState.workers.some((worker) => worker.id === selectedWorkerId)
  const workerIds = new Set(refreshedState.workers.map((worker) => worker.id))
  const collapsedWorkerIds = (latestState.collapsedWorkerIds || []).filter((id) => workerIds.has(id))
  const workers = SortWorkers.sortWorkers(refreshedState.workers, sortColumn, sortDirection)
  let nextSelectedWorkerId = selectedWorkerId
  if (!selectedWorkerExists && selectedWorkerId) {
    nextSelectedWorkerId = refreshedState.workers[0]?.id
  }
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs via wrapCommand, which merges onto the latest state; focus/sort/collapse fields are re-read from latestState above
    ...state,
    ...refreshedState,
    collapsedWorkerIds,
    hasFocus: latestState.hasFocus,
    selectedWorkerId: nextSelectedWorkerId,
    sortColumn,
    sortDirection,
    visibleWorkers: GetVisibleWorkers.getVisibleWorkers(workers, collapsedWorkerIds),
    workers,
  }
}
