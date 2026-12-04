import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetVisibleWorkers from '../GetVisibleWorkers/GetVisibleWorkers.ts'
import { viewLifetime } from '../WorkersState/WorkersState.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

const applyComponentState = (currentState: WorkersState, state: Omit<WorkersState, 'visibleWorkers' | typeof viewLifetime>): WorkersState => {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new TypeError('Workers state must be an object')
  }
  const { collapsedWorkerIds = [], uid, workers } = state
  if (uid !== currentState.uid) {
    throw new Error(`Workers state uid must remain ${currentState.uid}`)
  }
  return { ...state, [viewLifetime]: currentState[viewLifetime], visibleWorkers: GetVisibleWorkers.getVisibleWorkers(workers, collapsedWorkerIds) }
}

export const setComponentState = WorkersStates.wrapCommand(applyComponentState)
