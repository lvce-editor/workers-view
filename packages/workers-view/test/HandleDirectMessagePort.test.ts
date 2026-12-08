import { afterEach, expect, jest, test } from '@jest/globals'
import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import { handleDirectMessagePort } from '../src/parts/HandleDirectMessagePort/HandleDirectMessagePort.ts'

const ports: MessagePort[] = []

afterEach(() => {
  for (const port of ports) port.close()
  ports.length = 0
})

test('is registered as the Workers.handleMessagePort command', () => {
  expect(commandMap['Workers.handleMessagePort']).toBe(handleDirectMessagePort)
})

test('dispatches viewlet commands through the workers command map', async () => {
  const requestRender = jest.fn()
  RendererWorker.registerMockRpc({ 'Viewlet.requestRender': requestRender })
  const { port1, port2 } = new MessageChannel()
  ports.push(port1, port2)
  const peer = await PlainMessagePortRpc.create({ commandMap: {}, messagePort: port2 })
  await handleDirectMessagePort(port1, false)
  await expect(peer.invoke('Viewlet.executeViewletCommand', 8, 'unknown')).rejects.toThrow('Viewlet command not found: unknown')
  await peer.invoke('Viewlet.executeViewletCommand', 8, 'dispose')
  expect(requestRender).toHaveBeenCalledWith(8)
})
