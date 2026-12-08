import type { SortDirection } from '../SortDirection/SortDirection.ts'

export interface TrackedWorker {
  readonly id: string
  readonly name: string
  readonly parentId?: string
  readonly runtimeName: string
}

export interface DisplayedWorker extends TrackedWorker {
  readonly cpu?: number | null
  readonly memory: number | null
  readonly memoryTrend?: {
    readonly direction: 'growing' | 'shrinking'
    readonly bytesPerSecond: number
  }
  readonly synthetic?: boolean
}

export interface VisibleWorker extends DisplayedWorker {
  readonly depth: number
  readonly expanded: boolean
  readonly hasChildren: boolean
}

export interface MemorySample {
  readonly id: string
  readonly memory: number
  readonly timestamp: number
}

export type SortColumn = 'cpu' | 'memory' | 'name'

// The lifetime follows state snapshots locally. Symbol keys are omitted from RPC snapshots.
export const viewLifetime = Symbol('workersViewLifetime')

export interface WorkersState {
  readonly collapsedWorkerIds?: readonly string[]
  readonly domRendered: boolean
  readonly error: Error | undefined
  readonly errorHeight: number
  readonly hasFocus: boolean
  readonly headerHeight: number
  readonly height: number
  readonly loaded: boolean
  readonly memorySamples?: readonly MemorySample[]
  readonly platform: number
  readonly rowHeight: number
  readonly scrollTop: number
  readonly selectedWorkerId: string | undefined
  readonly sortColumn: SortColumn | undefined
  readonly sortDirection: SortDirection | undefined
  readonly uid: number
  readonly [viewLifetime]?: AbortController | undefined
  readonly visibleWorkers: readonly VisibleWorker[]
  readonly width: number
  readonly workers: readonly DisplayedWorker[]
  readonly x: number
  readonly y: number
}
