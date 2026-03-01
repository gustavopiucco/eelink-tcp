import { BufferReader } from '../../../utils/BufferReader';
import type { ConnectionStateManager } from '../../../utils/ConnectionStateManager';
import { sendLoginResponse } from '../server/sendLoginResponse';
import type { PacketHeader } from '../../../types/index';
import { authenticate } from '../../../services/authenticationService';

export async function receiveLogin(header: PacketHeader, content: Buffer, connectionState: ConnectionStateManager): Promise<void> {
  const reader = new BufferReader(content);

  const imei = reader.subarray(reader.offset, reader.offset + 8).toString('hex');
  const language = '0x' + reader.readUInt8().toString(16).padStart(2, '0');
  const timezone = reader.readInt8(); // Int8 increments of 15 minutes relative to UTC
  const systemVersion = reader.readUInt16BE();
  const appVersion = reader.readUInt16BE();
  const psVersion = reader.readUInt16BE();
  const psOriginalSize = reader.readUInt16BE();
  const psCompressedSize = reader.readUInt16BE();
  const psChecksum = reader.readUInt16BE();

  console.log(`🔐 Received Login Packet from ${connectionState.getClientAddress()} (${connectionState.getClientId()}). Authenticated with IMEI: ${imei}`);

  await authenticate(connectionState, imei,
    {
      language,
      timezone,
      systemVersion,
      appVersion,
      psVersion,
      psOriginalSize,
      psCompressedSize,
      psChecksum,
    });

  sendLoginResponse(connectionState.getSocket(), header.sequence);
}

export default receiveLogin;
