import { Socket } from 'net';
import { BufferWriter } from '../../../utils/BufferWriter';

export function sendWarningResponse(socket: Socket, sequence: number): void {
  const writer = new BufferWriter();

  // Header
  writer.writeUInt16BE(0x6767); // Mark "gg"
  writer.writeUInt8(0x14); // PID: Warning Response
  writer.writeUInt16BE(0); // Size placeholder
  const sizeOffset = writer.getOffset() - 2; // Offset of the size field
  writer.writeUInt16BE(sequence); // Sequence number equal to the one received

  // Empty content for now

  writer.setSize(sizeOffset);
  writer.send(socket);
}

export default sendWarningResponse;
