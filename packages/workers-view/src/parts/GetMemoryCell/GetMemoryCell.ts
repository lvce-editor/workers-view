import { VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { DisplayedWorker } from '../WorkersState/WorkersState.ts'
import * as AriaRoles from '../AriaRoles/AriaRoles.ts'
import * as FormatMemoryRate from '../FormatMemoryRate/FormatMemoryRate.ts'
import * as GetMemoryText from '../GetMemoryText/GetMemoryText.ts'
import * as WorkersViewStrings from '../WorkersViewStrings/WorkersViewStrings.ts'

export const getMemoryCell = (worker: DisplayedWorker): VirtualDomNode[] => {
  if (!worker.memoryTrend) {
    return [
      {
        className: 'WorkersViewWorkerCell',
        ...(!worker.synthetic && { 'data-contextMenuWorkerId': worker.id }),
        role: AriaRoles.Cell,
        textContent: GetMemoryText.getMemoryText(worker.memory, worker.synthetic),
        type: VirtualDomElements.Td,
      },
    ]
  }
  const growing = worker.memoryTrend.direction === 'growing'
  const rate = FormatMemoryRate.formatMemoryRate(worker.memoryTrend.bytesPerSecond)
  const memoryChildren: VirtualDomNode[] = [
    {
      className: 'WorkersViewMemory',
      ...(!worker.synthetic && { 'data-contextMenuWorkerId': worker.id }),
      textContent: GetMemoryText.getMemoryText(worker.memory, worker.synthetic),
      type: VirtualDomElements.Span,
    },
    {
      ariaLabel: growing ? WorkersViewStrings.memoryGrowing(rate) : WorkersViewStrings.memoryShrinking(rate),
      className: growing ? 'WorkersViewMemoryTrend WorkersViewMemoryTrendGrowing' : 'WorkersViewMemoryTrend WorkersViewMemoryTrendShrinking',
      ...(!worker.synthetic && { 'data-contextMenuWorkerId': worker.id }),
      textContent: `${growing ? '↑' : '↓'} ${rate}`,
      type: VirtualDomElements.Span,
    },
  ]
  return [
    {
      childCount: memoryChildren.length,
      className: 'WorkersViewWorkerCell',
      ...(!worker.synthetic && { 'data-contextMenuWorkerId': worker.id }),
      role: AriaRoles.Cell,
      type: VirtualDomElements.Td,
    },
    ...memoryChildren,
  ]
}
