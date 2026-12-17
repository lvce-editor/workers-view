import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetVisibleWorkers from '../GetVisibleWorkers/GetVisibleWorkers.ts'
import { Ascending, Descending } from '../SortDirection/SortDirection.ts'
import { viewLifetime } from '../WorkersState/WorkersState.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

const legacySortDirections = { ascending: Ascending, descending: Descending } as const

const applyComponentState = (currentState: WorkersState, rawState: unknown): WorkersState => {
  // The state comes from a command argument, so validate it at runtime.
  if (!rawState || typeof rawState !== 'object' || Array.isArray(rawState)) {
    throw new TypeError('Workers state must be an object')
  }
  type LayoutHeight = 'errorHeight' | 'headerHeight' | 'rowHeight'
  type ComponentState = Omit<WorkersState, LayoutHeight | 'sortDirection' | 'visibleWorkers' | typeof viewLifetime> &
    Partial<Pick<WorkersState, LayoutHeight>> & {
      readonly sortDirection: WorkersState['sortDirection'] | keyof typeof legacySortDirections
    }
  const state = rawState as ComponentState
  const {
    collapsedWorkerIds = [],
    errorHeight = currentState.errorHeight,
    headerHeight = currentState.headerHeight,
    rowHeight = currentState.rowHeight,
    sortDirection,
    uid,
    workers,
  } = state
  if (uid !== currentState.uid) {
    throw new Error(`Workers state uid must remain ${currentState.uid}`)
  }
  return {
    ...state,
    errorHeight,
    headerHeight,
    rowHeight,
    sortDirection: typeof sortDirection === 'string' ? legacySortDirections[sortDirection] : sortDirection,
    [viewLifetime]: currentState[viewLifetime],
    visibleWorkers: GetVisibleWorkers.getVisibleWorkers(workers, collapsedWorkerIds),
  }
}

export const setComponentState = WorkersStates.wrapCommand(applyComponentState)
