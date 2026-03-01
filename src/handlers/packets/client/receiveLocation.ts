import { BufferReader } from '../../../utils/BufferReader';
import type { ConnectionStateManager } from '../../../utils/ConnectionStateManager';
import { parsePositionPacket } from '../../../utils/parsePositionPacket';
import { sendLocationResponse } from '../server/sendLocationResponse';
import type { PacketHeader } from '../../../types/index';
import parseHardwarePacket from '../../../utils/parseHardwarePacket';

export async function receiveLocation(header: PacketHeader, content: Buffer, clientState: ConnectionStateManager): Promise<void> {
  console.log(`📍 Received Location Packet from ${clientState.getClientAddress()} (${clientState.getClientId()})`);

  const reader = new BufferReader(content);
  await parsePositionPacket(reader, clientState);
  await parseHardwarePacket(reader, clientState);

  sendLocationResponse(clientState.getSocket(), header.sequence);
}

export default receiveLocation;
