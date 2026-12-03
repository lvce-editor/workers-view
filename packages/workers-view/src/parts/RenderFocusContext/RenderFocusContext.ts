import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'

export const renderFocusContext = (oldState: WorkersState, newState: WorkersState): RenderCommand | readonly [] => {
  if (oldState.hasFocus === newState.hasFocus) return []
  if (!newState.hasFocus) return ['Viewlet.unsetAdditionalFocus', newState.uid, WhenExpression.FocusWorkers]
  return [ViewletCommand.SetFocusContext, newState.uid, WhenExpression.FocusWorkers]
}
