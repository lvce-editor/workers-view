import type { Test } from '@lvce-editor/test-with-playwright'

interface ComponentInfo {
  readonly moduleId: string
  readonly uid: number
}

interface WorkerState {
  readonly id: string
  readonly memory: number | null
}

interface WorkersState {
  readonly memorySamples: readonly unknown[]
  readonly [key: string]: unknown
  readonly uid: number
  readonly workers: readonly WorkerState[]
}

export const name = 'viewlet.workers-memory-trend'

export const test: Test = async ({ Command, ComponentState, expect, Locator, QuickPick, Settings }) => {
  const preference = 'workers.memoryUsageTrend.enabled'
  await Settings.update({ [preference]: true })
  await QuickPick.open()
  await QuickPick.setValue('>workers')
  await QuickPick.selectItem('Developer: Open Workers View')

  const workersView = Locator('.WorkersView')
  await expect(workersView).toBeVisible()
  const components = await ComponentState.getComponents()
  const component = components.find((item) => item.moduleId === 'Workers')
  if (!component) throw new Error('Expected the Workers component to be open')

  await Command.execute('Workers.refresh', component.uid)
  const state = await ComponentState.getState(component.uid)
  const { workers } = state
  if (workers.some((item) => item.memory !== null)) throw new Error('Expected browser workers to have unavailable memory measurements')
  await ComponentState.setState(component.uid, {
    ...state,
    memorySamples: [{ id: 'stale-worker', memory: 1000, timestamp: Date.now() - 10_000 }],
  })
  await Command.execute('Workers.refresh', component.uid)
  const memoryTrend = Locator('.WorkersViewMemoryTrend')
  await expect(memoryTrend).toHaveCount(0)
  const unavailableState = await ComponentState.getState(component.uid)
  if (unavailableState.memorySamples.length > 0) throw new Error('Expected unavailable memory to clear trend history')

  await Settings.update({ [preference]: false })
  await Command.execute('Workers.refresh', component.uid)
  await expect(memoryTrend).toHaveCount(0)
  const disabledState = await ComponentState.getState(component.uid)
  if (disabledState.memorySamples.length > 0) throw new Error('Expected disabling trends to clear trend history')
}
