import type { Test } from '@lvce-editor/test-with-playwright'

interface ComponentInfo {
  readonly moduleId: string
  readonly uid: number
}

export const name = 'viewlet.workers-tree-grid'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await QuickPick.open()
  await QuickPick.setValue('>workers')
  await QuickPick.selectItem('Developer: Open Workers View')

  const workersView = Locator('.WorkersView')
  const table = workersView.locator('.WorkersViewTable')
  await expect(table).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const components = await Command.execute<readonly ComponentInfo[]>('ComponentState.getComponents')
  const component = components.find((item) => item.moduleId === 'Workers')
  if (!component) throw new Error('Expected Workers component to exist')
  const state = await Command.execute<Record<string, unknown>>('Workers.getComponentState', component.uid)
  const workers = [
    { id: 'workers-tree-grid-renderer', name: 'Renderer Worker', runtimeName: 'Renderer Worker' },
    { id: 'workers-tree-grid-panel', name: 'Panel Worker', parentId: 'workers-tree-grid-renderer', runtimeName: 'Panel Worker' },
    {
      id: 'workers-tree-grid-extension-management',
      name: 'Extension Management Worker',
      parentId: 'workers-tree-grid-renderer',
      runtimeName: 'Extension Management Worker',
    },
    {
      id: 'workers-tree-grid-eslint',
      name: 'ESLint Worker',
      parentId: 'workers-tree-grid-extension-management',
      runtimeName: 'ESLint Worker',
    },
    {
      id: 'workers-tree-grid-eslint-module-resolution',
      name: 'ESLint Module Resolution Worker',
      parentId: 'workers-tree-grid-extension-management',
      runtimeName: 'ESLint Module Resolution Worker',
    },
    {
      id: 'workers-tree-grid-eslint-evaluation',
      name: 'ESLint Evaluation Worker',
      parentId: 'workers-tree-grid-extension-management',
      runtimeName: 'ESLint Evaluation Worker',
    },
    {
      id: 'workers-tree-grid-editor',
      name: 'Editor Worker',
      parentId: 'workers-tree-grid-renderer',
      runtimeName: 'Editor Worker',
    },
    {
      id: 'workers-tree-grid-syntax-highlighting',
      name: 'Syntax Highlighting Worker',
      parentId: 'workers-tree-grid-editor',
      runtimeName: 'Syntax Highlighting Worker',
    },
  ]
  await Command.execute('Workers.setComponentState', {
    ...state,
    collapsedWorkerIds: [],
    error: new Error('Freeze Workers tree-grid e2e state'),
    loaded: true,
    selectedWorkerId: 'workers-tree-grid-renderer',
    sortColumn: 'name',
    sortDirection: 2,
    uid: component.uid,
    workers,
  })

  const row = (id: string): ReturnType<typeof table.locator> => table.locator(`.WorkersViewWorkerRow[data-worker-id="${id}"]`)
  await expect(row('workers-tree-grid-renderer')).toHaveAttribute('aria-level', '1')
  await expect(row('workers-tree-grid-editor')).toHaveAttribute('aria-level', '2')
  await expect(row('workers-tree-grid-syntax-highlighting')).toHaveAttribute('aria-level', '3')
  await expect(row('workers-tree-grid-extension-management')).toHaveAttribute('aria-level', '2')
  await expect(row('workers-tree-grid-panel')).toHaveAttribute('aria-level', '2')
  await expect(row('workers-tree-grid-eslint')).toHaveAttribute('aria-level', '3')
  const indentedNameCell = (id: string, padding: number): ReturnType<typeof table.locator> =>
    row(id).locator(`.WorkersViewNameCell[style*="padding-left: ${padding}px"]`)
  await expect(indentedNameCell('workers-tree-grid-editor', 16)).toBeVisible()
  await expect(indentedNameCell('workers-tree-grid-eslint', 32)).toBeVisible()
  await expect(row('workers-tree-grid-eslint-evaluation')).toHaveAttribute('aria-level', '3')
  await expect(row('workers-tree-grid-eslint-module-resolution')).toHaveAttribute('aria-level', '3')

  await Command.execute('Viewlet.focusSelector', component.uid, '.WorkersViewTable')
  const focusedElement = Locator(':focus')
  await expect(focusedElement).toHaveAttribute('class', 'WorkersViewTable')
  await expect(row('workers-tree-grid-renderer')).toHaveAttribute(
    'class',
    'WorkersViewWorkerRow WorkersViewWorkerRowSelected WorkersViewWorkerRowFocused',
  )
  await KeyBoard.press('ArrowDown')
  await expect(row('workers-tree-grid-panel')).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('ArrowDown')
  await expect(row('workers-tree-grid-extension-management')).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('ArrowRight')
  await expect(row('workers-tree-grid-eslint')).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('ArrowLeft')
  await expect(row('workers-tree-grid-extension-management')).toHaveAttribute('aria-selected', 'true')

  await KeyBoard.press('ArrowLeft')
  await expect(row('workers-tree-grid-eslint')).toBeHidden()
  await expect(row('workers-tree-grid-eslint-evaluation')).toBeHidden()
  await expect(row('workers-tree-grid-eslint-module-resolution')).toBeHidden()
  await expect(row('workers-tree-grid-editor')).toBeVisible()
  await expect(row('workers-tree-grid-syntax-highlighting')).toBeVisible()
  await expect(row('workers-tree-grid-extension-management')).toHaveAttribute('aria-expanded', 'false')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Exercise the real disclosure control.
  await row('workers-tree-grid-extension-management').locator('.WorkersViewDisclosure').click()
  await expect(indentedNameCell('workers-tree-grid-eslint', 32)).toBeVisible()
  await expect(row('workers-tree-grid-extension-management')).toHaveAttribute('aria-expanded', 'true')
}
