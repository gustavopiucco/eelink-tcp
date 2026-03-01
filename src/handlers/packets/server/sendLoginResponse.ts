import { Socket } from 'net';
import { BufferWriter } from '../../../utils/BufferWriter';

export function sendLoginResponse(socket: Socket, sequence: number): void {
  const writer = new BufferWriter();

  // Header
  writer.writeUInt16BE(0x6767); // Mark "gg"
  writer.writeUInt8(0x01); // PID: Login Response
  writer.writeUInt16BE(0); // Size placeholder
  const sizeOffset = writer.getOffset() - 2; // Offset of the size field
  writer.writeUInt16BE(sequence); // Sequence same as received

  // Content
  const nowSeconds = Math.floor(Date.now() / 1000);
  writer.writeUInt32BE(nowSeconds); // Time (UTC) in seconds
  writer.writeUInt16BE(0x0202); // Supported version
  writer.writeUInt8(0x00); // PS Action mask

  writer.setSize(sizeOffset);
  writer.send(socket);
}

export default sendLoginResponse;
