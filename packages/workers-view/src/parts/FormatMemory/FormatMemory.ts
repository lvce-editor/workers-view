import prettyBytes from 'pretty-bytes'
import * as WorkersViewStrings from '../WorkersViewStrings/WorkersViewStrings.ts'

export const formatMemory = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes < 0) return WorkersViewStrings.unavailable()
  if (bytes < 1024) return prettyBytes(Math.round(bytes), { binary: true, maximumFractionDigits: 0 })
  return prettyBytes(bytes, { binary: true, maximumFractionDigits: 1, minimumFractionDigits: 1 })
}
