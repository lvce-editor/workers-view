import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as GetWorkersVirtualDom from '../GetWorkersVirtualDom/GetWorkersVirtualDom.ts'

export const renderDom = (_oldState: WorkersState, newState: WorkersState): RenderCommand => [
  ViewletCommand.SetDom2,
  newState.uid,
  GetWorkersVirtualDom.getWorkersVirtualDom(
    newState.workers,
    newState.loaded,
    newState.platform,
    newState.error,
    newState.sortColumn,
    newState.sortDirection,
    newState.selectedWorkerId,
    newState.hasFocus,
    newState.collapsedWorkerIds,
  ),
]
