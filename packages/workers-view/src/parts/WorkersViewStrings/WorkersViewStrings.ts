import * as I18nString from '../I18nString/I18nString.ts'
import * as UiStrings from '../UiStrings/UiStrings.ts'

export const workers = (): string => I18nString.i18nString(UiStrings.Workers)
export const name = (): string => I18nString.i18nString(UiStrings.Name)
export const heapUse = (): string => I18nString.i18nString(UiStrings.HeapUse)
export const unavailable = (): string => I18nString.i18nString(UiStrings.Unavailable)
export const noWorkersAreRunning = (): string => I18nString.i18nString(UiStrings.NoWorkersAreRunning)
export const terminateWorker = (): string => I18nString.i18nString(UiStrings.TerminateWorker)
export const takeHeapSnapshot = (): string => I18nString.i18nString(UiStrings.TakeHeapSnapshot)
export const takingHeapSnapshot = (workerName: string): string => I18nString.i18nString(UiStrings.TakingHeapSnapshot, { PH1: workerName })
export const memoryGrowing = (rate: string): string => `${I18nString.i18nString(UiStrings.MemoryGrowing)} ${rate}`
export const memoryShrinking = (rate: string): string => `${I18nString.i18nString(UiStrings.MemoryShrinking)} ${rate}`
export const expandWorker = (): string => I18nString.i18nString(UiStrings.ExpandWorker)
export const collapseWorker = (): string => I18nString.i18nString(UiStrings.CollapseWorker)
export const metaWorkers = (): string => I18nString.i18nString(UiStrings.MetaWorkers)
export const viewWorkers = (): string => I18nString.i18nString(UiStrings.ViewWorkers)
