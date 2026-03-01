import { Socket } from 'net';
import { BufferWriter } from '../../../utils/BufferWriter';

export function sendLocationResponse(socket: Socket, sequence: number): void {
  const writer = new BufferWriter();

  // Header
  writer.writeUInt16BE(0x6767); // Mark "gg"
  writer.writeUInt8(0x12); // PID: Location Response
  writer.writeUInt16BE(0); // Size placeholder
  const sizeOffset = writer.getOffset() - 2; // Offset of the size field
  writer.writeUInt16BE(sequence); // Sequence number equal to the one received

  writer.setSize(sizeOffset);
  writer.send(socket);
}

export default sendLocationResponse;
