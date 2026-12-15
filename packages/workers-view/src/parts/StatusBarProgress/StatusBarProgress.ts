import { RendererWorker } from '@lvce-editor/rpc-registry'

// The status bar indicator is informational only: a hidden status bar or an
// older status bar worker without progress support must not break the task.
const invokeStatusBar = async (method: string, ...args: readonly string[]): Promise<void> => {
  try {
    await RendererWorker.invoke(method, ...args)
  } catch {
    // ignore
  }
}

export const show = async (id: string, label: string): Promise<void> => {
  await invokeStatusBar('StatusBar.showProgress', id, label)
}

export const hide = async (id: string): Promise<void> => {
  await invokeStatusBar('StatusBar.hideProgress', id)
}
