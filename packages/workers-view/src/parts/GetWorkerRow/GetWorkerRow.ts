import { mergeClassNames, VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { VisibleWorker } from '../WorkersState/WorkersState.ts'
import * as AriaRoles from '../AriaRoles/AriaRoles.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as GetDisclosureButton from '../GetDisclosureButton/GetDisclosureButton.ts'
import * as GetMemoryCell from '../GetMemoryCell/GetMemoryCell.ts'
import * as GetRowClassName from '../GetRowClassName/GetRowClassName.ts'

const nameCellClassName = mergeClassNames('WorkersViewWorkerCell', 'WorkersViewNameCell')

export const getWorkerRow = (worker: VisibleWorker, showMemory: boolean, selected: boolean, hasFocus: boolean): readonly VirtualDomNode[] => {
  const className = GetRowClassName.getRowClassName(selected, hasFocus)
  const cells: VirtualDomNode[] = [
    {
      childCount: worker.hasChildren ? 2 : 1,
      className: nameCellClassName,
      ...(!worker.synthetic && { 'data-contextMenuWorkerId': worker.id }),
      paddingLeft: worker.depth > 1 ? `${(worker.depth - 1) * 16}px` : undefined,
      role: AriaRoles.Cell,
      type: VirtualDomElements.Td,
    },
    ...GetDisclosureButton.getDisclosureButton(worker),
    {
      className: 'WorkersViewWorkerName',
      'data-contextMenuWorkerId': worker.id,
      textContent: worker.name,
      type: VirtualDomElements.Span,
    },
  ]
  if (showMemory) {
    cells.push(...GetMemoryCell.getMemoryCell(worker))
  }
  return [
    {
      'aria-selected': selected,
      ariaExpanded: worker.hasChildren ? worker.expanded : undefined,
      ariaLabel: worker.name,
      ariaLevel: worker.depth,
      childCount: showMemory ? 2 : 1,
      className,
      'data-contextMenuWorkerId': worker.id,
      'data-workerId': worker.id,
      onClick: DomEventListenerFunctions.SelectWorker,
      role: AriaRoles.Row,
      type: VirtualDomElements.Tr,
    },
    ...cells,
  ]
}
