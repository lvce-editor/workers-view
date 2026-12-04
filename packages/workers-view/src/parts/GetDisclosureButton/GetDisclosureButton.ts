import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { VisibleWorker } from '../WorkersState/WorkersState.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import * as WorkersViewStrings from '../WorkersViewStrings/WorkersViewStrings.ts'

export const getDisclosureButton = (worker: VisibleWorker): readonly VirtualDomNode[] => {
  if (!worker.hasChildren) return []
  return [
    {
      ariaLabel: worker.expanded ? WorkersViewStrings.collapseWorker() : WorkersViewStrings.expandWorker(),
      className: 'WorkersViewDisclosure',
      'data-workerId': worker.id,
      onClick: DomEventListenerFunctions.ToggleWorker,
      textContent: worker.expanded ? '▾' : '▸',
      type: VirtualDomElements.Button,
    },
  ]
}
