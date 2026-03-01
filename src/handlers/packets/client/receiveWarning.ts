import { BufferReader } from '../../../utils/BufferReader';
import { parsePositionPacket } from '../../../utils/parsePositionPacket';
import { sendWarningResponse } from '../server/sendWarningResponse';
import type { PacketHeader } from '../../../types/index';
import type { ConnectionStateManager } from '../../../utils/ConnectionStateManager';

export async function receiveWarning(header: PacketHeader, content: Buffer, clientState: ConnectionStateManager): Promise<void> {
  console.log(`⚠️ Received Warning Packet from ${clientState.getClientAddress()} (${clientState.getClientId()})`);

  const reader = new BufferReader(content);
  await parsePositionPacket(reader, clientState);

  sendWarningResponse(clientState.getSocket(), header.sequence);
}

export default receiveWarning;
