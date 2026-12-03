import { ViewletCommand } from '@lvce-editor/constants'
import { diffTree } from '@lvce-editor/virtual-dom-worker'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetWorkersVirtualDom from '../GetWorkersVirtualDom/GetWorkersVirtualDom.ts'

export const renderIncremental = (oldState: WorkersState, newState: WorkersState): RenderCommand => {
  const oldDom = GetWorkersVirtualDom.getWorkersVirtualDom(
    oldState.workers,
    oldState.loaded,
    oldState.platform,
    oldState.error,
    oldState.sortColumn,
    oldState.sortDirection,
    oldState.selectedWorkerId,
    oldState.hasFocus,
    oldState.collapsedWorkerIds,
  )
  const newDom = GetWorkersVirtualDom.getWorkersVirtualDom(
    newState.workers,
    newState.loaded,
    newState.platform,
    newState.error,
    newState.sortColumn,
    newState.sortDirection,
    newState.selectedWorkerId,
    newState.hasFocus,
    newState.collapsedWorkerIds,
  )
  return [ViewletCommand.SetPatches, newState.uid, diffTree(oldDom, newDom)]
}
