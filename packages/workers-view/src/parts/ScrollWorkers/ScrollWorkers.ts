import type { WorkersState } from '../WorkersState/WorkersState.ts'

export const scrollWorkers = (state: WorkersState, scrollTop: number): WorkersState => {
  const { scrollTop: currentScrollTop } = state
  if (scrollTop === currentScrollTop || scrollTop < 0 || !Number.isFinite(scrollTop)) {
    return state
  }
  return { ...state, scrollTop }
}
