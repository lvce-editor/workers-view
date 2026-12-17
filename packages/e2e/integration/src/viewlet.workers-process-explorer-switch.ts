import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.workers-process-explorer-switch'

export const test: Test = async ({ Command, expect, Locator, Main, QuickPick }) => {
  const openWorkers = async (): Promise<void> => {
    await QuickPick.open()
    await QuickPick.setValue('>workers')
    await QuickPick.selectItem('Developer: Open Workers View')
  }

  await openWorkers()
  const workersView = Locator('.WorkersView')
  const workersTable = workersView.locator('.WorkersViewTable')
  await expect(workersTable).toBeVisible()

  const processExplorerTable = Locator('.ProcessExplorerTable')
  const viewletError = Locator('.ViewletErrorMessage')
  for (let i = 0; i < 2; i++) {
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Developer.openProcessExplorer')
    await expect(processExplorerTable).toBeVisible()
    await expect(viewletError).toHaveCount(0)
    await Main.closeActiveEditor()
    await expect(workersView).toBeVisible()
    await expect(workersTable).toBeVisible()
    // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
    await Command.execute('Workers.refresh')
    await expect(workersTable).toBeVisible()
  }

  await Main.closeActiveEditor()
  await openWorkers()
  await expect(workersTable).toBeVisible()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Developer.openProcessExplorer')
  await expect(processExplorerTable).toBeVisible()
  await expect(viewletError).toHaveCount(0)
}
