import type { SortColumn, SortDirection, WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetVisibleWorkers from '../GetVisibleWorkers/GetVisibleWorkers.ts'
import * as SortWorkers from './SortWorkers.ts'

const getInitialDirection = (sortColumn: SortColumn): SortDirection => (sortColumn === 'name' ? 'ascending' : 'descending')

export const toggleSort = (state: WorkersState, sortColumn: SortColumn): WorkersState => {
  const { collapsedWorkerIds = [], sortColumn: previousSortColumn, sortDirection: previousSortDirection, workers } = state
  let sortDirection = getInitialDirection(sortColumn)
  if (previousSortColumn === sortColumn && previousSortDirection) {
    sortDirection = previousSortDirection === 'ascending' ? 'descending' : 'ascending'
  }
  const sortedWorkers = SortWorkers.sortWorkers(workers, sortColumn, sortDirection)
  return {
    ...state,
    sortColumn,
    sortDirection,
    visibleWorkers: GetVisibleWorkers.getVisibleWorkers(sortedWorkers, collapsedWorkerIds),
    workers: sortedWorkers,
  }
}
