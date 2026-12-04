import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { WorkersState } from '../WorkersState/WorkersState.ts'
import { viewLifetime } from '../WorkersState/WorkersState.ts'

const registry = ViewletRegistry.create<WorkersState>()

export const { get, getCommandIds, registerCommands, set, wrapCommand } = registry

export const dispose = (uid: number): void => {
  const lifetime = get(uid)?.newState[viewLifetime]
  registry.dispose(uid)
  lifetime?.abort()
}
