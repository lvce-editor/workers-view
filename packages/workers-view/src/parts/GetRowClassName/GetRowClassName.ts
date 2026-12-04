import { mergeClassNames } from '@lvce-editor/virtual-dom-worker'

export const getRowClassName = (selected: boolean, hasFocus: boolean): string => {
  if (!selected) return 'WorkersViewWorkerRow'
  const focusClassName = hasFocus ? 'WorkersViewWorkerRowFocused' : 'WorkersViewWorkerRowBlurred'
  return mergeClassNames('WorkersViewWorkerRow', 'WorkersViewWorkerRowSelected', focusClassName)
}
