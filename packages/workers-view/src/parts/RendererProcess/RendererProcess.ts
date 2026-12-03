import type { Rpc } from '@lvce-editor/rpc'
import { RendererProcess as RendererProcessRegistry } from '@lvce-editor/rpc-registry'

export const invoke = <T>(method: string, ...params: readonly unknown[]): Promise<T> => RendererProcessRegistry.invoke(method, ...params)
export const set = (rpc: Rpc): void => RendererProcessRegistry.set(rpc)
