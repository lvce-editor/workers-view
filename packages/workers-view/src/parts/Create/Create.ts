import type { WorkersState } from '../WorkersState/WorkersState.ts'
import * as Dispose from '../Dispose/Dispose.ts'
import { Ascending } from '../SortDirection/SortDirection.ts'
import { viewLifetime } from '../WorkersState/WorkersState.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

export const create = (uid: number, _uri: string, x: number, y: number, width: number, height: number, platform: number, _assetDir: string): void => {
  Dispose.dispose(uid)
  const state: WorkersState = {
    domRendered: false,
    error: undefined,
    errorHeight: 30,
    hasFocus: false,
    headerHeight: 23,
    height,
    loaded: false,
    memorySamples: [],
    platform,
    rowHeight: 22,
    scrollTop: 0,
    selectedWorkerId: undefined,
    sortColumn: 'name',
    sortDirection: Ascending,
    uid,
    [viewLifetime]: new AbortController(),
    visibleWorkers: [],
    width,
    workers: [],
    x,
    y,
  }
  WorkersStates.set(uid, state, state)
}
