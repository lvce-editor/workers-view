import type { WorkersState } from '../WorkersState/WorkersState.ts'
import { Ascending } from '../SortDirection/SortDirection.ts'
import * as ViewLifetime from '../ViewLifetime/ViewLifetime.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

export const create = (uid: number, _uri: string, x: number, y: number, width: number, height: number, platform: number, _assetDir: string): void => {
  ViewLifetime.create(uid)
  const state: WorkersState = {
    domRendered: false,
    error: undefined,
    hasFocus: false,
    height,
    loaded: false,
    memorySamples: [],
    platform,
    scrollTop: 0,
    selectedWorkerId: undefined,
    sortColumn: 'name',
    sortDirection: Ascending,
    uid,
    visibleWorkers: [],
    width,
    workers: [],
    x,
    y,
  }
  WorkersStates.set(uid, state, state)
}
