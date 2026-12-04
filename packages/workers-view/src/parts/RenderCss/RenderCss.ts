import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { WorkersState } from '../WorkersState/WorkersState.ts'

export const renderCss = (_oldState: WorkersState, newState: WorkersState): RenderCommand => {
  const { height, uid, width } = newState
  return [ViewletCommand.SetCss, uid, `width:${width}px;height:${height}px;overflow:hidden;`]
}
