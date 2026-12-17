import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import { viewLifetime } from '../WorkersState/WorkersState.ts'

const registry = ViewletRegistry.create<WorkersState>()

export const { clear, get, getCommandIds, registerCommands, set, wrapCommand } = registry

// get() is typed non-null but returns undefined for disposed or unknown uids.
export const find = (uid: number): ReturnType<typeof get> | undefined => {
  return get(uid)
}

export const dispose = (uid: number): void => {
  const lifetime = find(uid)?.newState[viewLifetime]
  registry.dispose(uid)
  lifetime?.abort()
}
