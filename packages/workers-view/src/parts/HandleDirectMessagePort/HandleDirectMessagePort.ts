import { commandMap } from '../CommandMap/CommandMap.ts'
import * as HandleMessagePort from '../HandleMessagePort/HandleMessagePort.ts'

export const handleDirectMessagePort = (port: MessagePort, setAsRendererProcess?: boolean): Promise<void> =>
  HandleMessagePort.handleMessagePort(port, commandMap, setAsRendererProcess)
