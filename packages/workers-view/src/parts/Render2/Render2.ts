import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import * as DiffType from '../DiffType/DiffType.ts'
import * as RenderCss from '../RenderCss/RenderCss.ts'
import * as RenderDom from '../RenderDom/RenderDom.ts'
import * as RenderFocusContext from '../RenderFocusContext/RenderFocusContext.ts'
import * as RenderIncremental from '../RenderIncremental/RenderIncremental.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

type Renderer = (oldState: WorkersState, newState: WorkersState) => RenderCommand | readonly []

const getRenderer = (diffType: number): Renderer => {
  switch (diffType) {
    case DiffType.RenderCss:
      return RenderCss.renderCss
    case DiffType.RenderFocusContext:
      return RenderFocusContext.renderFocusContext
    case DiffType.RenderIncremental:
      return RenderIncremental.renderIncremental
    default:
      return RenderDom.renderDom
  }
}

export const render2 = (uid: number, diffTypes: readonly number[]): readonly (RenderCommand | readonly [])[] => {
  const pendingDiffs = [...new Set([...diffTypes, ...Diff2.diff2(uid)])]
  const { newState, oldState } = WorkersStates.get(uid)
  const hasDomRender = pendingDiffs.includes(DiffType.RenderDom) || pendingDiffs.includes(DiffType.RenderIncremental)
  const renderedState = hasDomRender ? { ...newState, domRendered: true } : newState
  WorkersStates.set(uid, renderedState, renderedState)
  return pendingDiffs.map((diffType) => getRenderer(diffType)(oldState, newState))
}
