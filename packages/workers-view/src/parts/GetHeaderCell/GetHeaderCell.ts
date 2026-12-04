import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { SortColumn } from '../WorkersState/WorkersState.ts'
import * as AriaRoles from '../AriaRoles/AriaRoles.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { Ascending, Descending, type SortDirection } from '../SortDirection/SortDirection.ts'

const ariaSort = { 0: undefined, [Ascending]: 'ascending', [Descending]: 'descending' } as const

export const getHeaderCell = (
  column: SortColumn,
  textContent: string,
  sortColumn: SortColumn | undefined,
  sortDirection: SortDirection | undefined,
): VirtualDomNode[] => [
  {
    'aria-sort': sortColumn === column ? ariaSort[sortDirection ?? 0] : 'none',
    childCount: 1,
    className: 'WorkersViewTableHeaderCell',
    role: AriaRoles.ColumnHeader,
    type: VirtualDomElements.Th,
  },
  {
    className: 'WorkersViewTableHeaderButton',
    'data-sortColumn': column,
    onKeyDown: DomEventListenerFunctions.SortHeaderByKeyboard,
    textContent,
    type: VirtualDomElements.Button,
  },
]
