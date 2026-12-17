import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.workers-process-explorer-switch'

export const test: Test = async ({ Developer, expect, Locator, Main, QuickPick, WorkersView }) => {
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
    await Developer.openProcessExplorer()
    await expect(processExplorerTable).toBeVisible()
    await expect(viewletError).toHaveCount(0)
    await Main.closeActiveEditor()
    await expect(workersView).toBeVisible()
    await expect(workersTable).toBeVisible()
    await WorkersView.refresh()
    await expect(workersTable).toBeVisible()
  }

  await Main.closeActiveEditor()
  await openWorkers()
  await expect(workersTable).toBeVisible()
  await Developer.openProcessExplorer()
  await expect(processExplorerTable).toBeVisible()
  await expect(viewletError).toHaveCount(0)
}
