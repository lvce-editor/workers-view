import { PlatformType } from '@lvce-editor/constants'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as SelectWorker from '../SelectWorker/SelectWorker.ts'
import * as SortByMemory from '../SortByMemory/SortByMemory.ts'
import * as SortByName from '../SortByName/SortByName.ts'

export const handleTableClick = (state: WorkersState, clientX: number, clientY: number, tableWidth: number): WorkersState => {
  const { error, errorHeight, headerHeight, platform, rowHeight, scrollTop, visibleWorkers, x, y } = state
  const relativeX = clientX - x
  if (tableWidth <= 0 || relativeX < 0 || relativeX >= tableWidth) {
    return state
  }
  const relativeY = clientY - y
  const columnCount = platform === PlatformType.Electron ? 2 : 1
  const tableTop = error ? errorHeight : 0
  const headerTop = tableTop
  if (relativeY >= headerTop && relativeY < headerTop + headerHeight) {
    const columnIndex = Math.floor((relativeX / tableWidth) * columnCount)
    if (columnIndex === 0) {
      return SortByName.sortByName(state)
    }
    return SortByMemory.sortByMemory(state)
  }
  const rowIndex = Math.floor((relativeY + scrollTop - tableTop - headerHeight) / rowHeight)
  const worker = visibleWorkers[rowIndex] as (typeof visibleWorkers)[number] | undefined
  if (!worker) {
    return state
  }
  return SelectWorker.selectWorker(state, worker.id)
}
