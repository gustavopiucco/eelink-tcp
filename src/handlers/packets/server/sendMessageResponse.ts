import { Socket } from 'net';
import { BufferWriter } from '../../../utils/BufferWriter';

export function sendMessageResponse(socket: Socket, sequence: number, phoneNumber: string): void {
  const writer = new BufferWriter();

  // Header
  writer.writeUInt16BE(0x6767); // Mark "gg"
  writer.writeUInt8(0x16); // PID
  writer.writeUInt16BE(0); // Size placeholder
  const sizeOffset = writer.getOffset() - 2; // Offset of the size field
  writer.writeUInt16BE(sequence); // Sequence number equal to the one received
  writer.writeString(21, phoneNumber); // Phone number (21 bytes)
  // result should be empty (N remaining bytes)

  writer.setSize(sizeOffset);
  writer.send(socket);
}

export default sendMessageResponse;
