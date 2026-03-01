import { Socket } from 'net';
import { BufferWriter } from '../../../utils/BufferWriter';

export function sendInstructionResponse(socket: Socket, sequence: number): void {
  const writer = new BufferWriter();

  // Header
  writer.writeUInt16BE(0x6767); // Mark "gg"
  writer.writeUInt8(0x80); // PID: Instruction Response
  writer.writeUInt16BE(0); // Size placeholder
  const sizeOffset = writer.getOffset() - 2; // Offset of the size field
  writer.writeUInt16BE(sequence); // Sequence same as received

  // Content
  writer.writeUInt8(0x00); // test, 1 byte

  // Update size placeholder with actual size
  writer.setSize(sizeOffset);
  writer.send(socket);
}

export default sendInstructionResponse;
