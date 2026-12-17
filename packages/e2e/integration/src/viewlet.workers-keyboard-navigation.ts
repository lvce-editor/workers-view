import type { Test } from '@lvce-editor/test-with-playwright'

interface ComponentInfo {
  readonly moduleId: string
  readonly uid: number
}

export const name = 'viewlet.workers-keyboard-navigation'

export const test: Test = async ({ Command, expect, KeyBoard, Locator, QuickPick }) => {
  await QuickPick.open()
  await QuickPick.setValue('>workers')
  await QuickPick.selectItem('Developer: Open Workers View')

  const workersView = Locator('.WorkersView')
  const focusedElement = Locator(':focus')
  const table = workersView.locator('.WorkersViewTable')
  await expect(table).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  const components = await Command.execute<readonly ComponentInfo[]>('ComponentState.getComponents')
  const component = components.find((item) => item.moduleId === 'Workers')
  if (!component) {
    throw new Error('Expected Workers component to exist')
  }
  const state = await Command.execute<Record<string, unknown>>('Workers.getComponentState', component.uid)

  const workers = [
    { id: 'worker-a', memory: 1, name: 'Zulu Worker', runtimeName: 'Zulu Worker' },
    { id: 'worker-b', memory: 2, name: 'Alpha Worker', runtimeName: 'Alpha Worker' },
    { id: 'worker-c', memory: 3, name: 'Mike Worker', runtimeName: 'Mike Worker' },
  ]
  await Command.execute('Workers.setComponentState', {
    ...state,
    error: new Error('Freeze Workers keyboard e2e state'),
    loaded: true,
    selectedWorkerId: 'worker-a',
    uid: component.uid,
    workers,
  })

  const rowA = table.locator('[data-worker-id="worker-a"]')
  const rowB = table.locator('[data-worker-id="worker-b"]')
  const rowC = table.locator('[data-worker-id="worker-c"]')
  await Command.execute('Viewlet.focusSelector', component.uid, '.WorkersViewTable')
  await expect(focusedElement).toHaveAttribute('class', 'WorkersViewTable')
  await expect(rowA).toHaveAttribute('class', 'WorkersViewWorkerRow WorkersViewWorkerRowSelected WorkersViewWorkerRowFocused')
  await KeyBoard.press('ArrowDown')
  await expect(rowB).toHaveAttribute('aria-selected', 'true')
  await expect(rowA).toHaveAttribute('aria-selected', 'false')
  await KeyBoard.press('ArrowDown')
  await expect(rowC).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('Home')
  await expect(rowA).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('ArrowUp')
  await expect(rowA).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('End')
  await expect(rowC).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('ArrowDown')
  await expect(rowC).toHaveAttribute('aria-selected', 'true')
  await KeyBoard.press('ArrowUp')
  await expect(rowB).toHaveAttribute('aria-selected', 'true')

  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Exercise actual row selection after keyboard focus.
  await rowA.click()
  await expect(rowA).toHaveAttribute('aria-selected', 'true')
  const nameHeaderButton = table.locator('.WorkersViewTableHeaderButton').nth(0)
  await expect(nameHeaderButton).toHaveText('Name')
  // eslint-disable-next-line e2e/no-direct-click, @typescript-eslint/no-deprecated -- Sorting must preserve selection by worker id.
  await nameHeaderButton.click()
  await expect(rowA).toHaveAttribute('aria-selected', 'true')

  await Command.execute('Viewlet.focusSelector', component.uid, '.WorkersViewTableHeaderButton')
  await expect(focusedElement).toHaveAttribute('class', 'WorkersViewTableHeaderButton')
  await KeyBoard.press('ArrowDown')
  await expect(rowA).toHaveAttribute('aria-selected', 'true')

  await Command.execute('Workers.setComponentState', {
    ...state,
    error: new Error('Freeze Workers keyboard e2e state'),
    loaded: true,
    uid: component.uid,
    workers: [],
  })
  await Command.execute('Viewlet.focusSelector', component.uid, '.WorkersViewTable')
  await expect(focusedElement).toHaveAttribute('class', 'WorkersViewTable')
  await KeyBoard.press('ArrowDown')
  await KeyBoard.press('ArrowUp')
  await KeyBoard.press('Home')
  await KeyBoard.press('End')
  const workerRows = table.locator('.WorkersViewWorkerRow')
  await expect(workerRows).toHaveCount(0)
}
