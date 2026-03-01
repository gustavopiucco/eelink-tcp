import { BufferReader } from '../../../utils/BufferReader';
import { parsePositionPacket } from '../../../utils/parsePositionPacket';
import type { PacketHeader } from '../../../types/index';
import type { ConnectionStateManager } from '../../../utils/ConnectionStateManager';
import sendMessageResponse from '../server/sendMessageResponse';

export async function receiveMessage(header: PacketHeader, content: Buffer, clientState: ConnectionStateManager): Promise<void> {
  console.log(`💬 Received Message Packet from ${clientState.getClientAddress()} (${clientState.getClientId()})`);

  const reader = new BufferReader(content);
  await parsePositionPacket(reader, clientState);
  const phoneNumber = reader.subarray(reader.offset, reader.offset + 21).toString('utf-8').replace(/\0/g, ''); // Read 21 bytes for phone number ignoring null chars
  const messageContent = reader.subarray(reader.offset + 21).toString('utf-8').replace(/\0/g, ''); // Read remaining bytes for message content ignoring null chars

  console.log(`💬 Message from number: ${phoneNumber}`);
  console.log(`💬 Message content: ${messageContent}`);

  sendMessageResponse(clientState.getSocket(), header.sequence, phoneNumber);
};

export default receiveMessage;
