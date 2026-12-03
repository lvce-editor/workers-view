import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as DiffType from '../DiffType/DiffType.ts'
import * as RenderCss from '../RenderCss/RenderCss.ts'
import * as RenderDom from '../RenderDom/RenderDom.ts'
import * as RenderFocusContext from '../RenderFocusContext/RenderFocusContext.ts'
import * as RenderIncremental from '../RenderIncremental/RenderIncremental.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

export const render2 = (uid: number, diffTypes: readonly number[]): readonly (RenderCommand | readonly [])[] => {
  const { newState, oldState } = WorkersStates.get(uid)
  const hasDomRender = diffTypes.includes(DiffType.RenderDom) || diffTypes.includes(DiffType.RenderIncremental)
  const renderedState = hasDomRender ? { ...newState, domRendered: true } : newState
  WorkersStates.set(uid, renderedState, renderedState)
  return diffTypes.map((diffType) => {
    if (diffType === DiffType.RenderCss) return RenderCss.renderCss(oldState, newState)
    if (diffType === DiffType.RenderIncremental) return RenderIncremental.renderIncremental(oldState, newState)
    if (diffType === DiffType.RenderFocusContext) return RenderFocusContext.renderFocusContext(oldState, newState)
    return RenderDom.renderDom(oldState, newState)
  })
}
