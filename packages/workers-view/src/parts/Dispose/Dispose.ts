import * as AutoRefresh from '../AutoRefresh/AutoRefresh.ts'
import * as WorkerMemory from '../WorkerMemory/WorkerMemory.ts'
import * as WorkersStates from '../WorkersStates/WorkersStates.ts'

export const dispose = (uid: number): void => {
  WorkersStates.dispose(uid)
  AutoRefresh.dispose(uid)
  WorkerMemory.dispose(uid)
}
