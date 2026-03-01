import type { ConnectionStateManager } from '../utils/ConnectionStateManager';
import { BufferReader } from '../utils/BufferReader';
import { receiveLocation } from './packets/client/receiveLocation';
import { receiveLogin } from './packets/client/receiveLogin';
import { receiveMessage } from './packets/client/receiveMessage';
import { receiveWarning } from './packets/client/receiveWarning';

const MARK_GG = 0x6767;
const MIN_HEADER_BYTES = 7; // Mark(2) + PID(1) + Size(2) + Sequence(2)

/**
 * Handles data received from a TCP client
 * @param {Buffer} data - Received data
 * @param {ConnectionStateManager} clientState - Client state manager
 */
export async function handleData(data: Buffer, clientState: ConnectionStateManager): Promise<void> {
  console.log(`📦 Buffer received: ${data.toString('hex')}`);

  const incompleteBuffer = clientState.getIncompletePacketBuffer();
  const buffered = incompleteBuffer ? Buffer.concat([incompleteBuffer, data]) : data;

  const reader = new BufferReader(buffered);

  while (reader.offset < reader.length) {
    const remaining = reader.length - reader.offset;

    if (remaining < MIN_HEADER_BYTES) {
      break;
    }

    const startOffset = reader.offset;
    const mark = reader.readUInt16BE();
    if (mark !== MARK_GG) {
      console.error(`❌ Invalid packet mark. Dropping buffer for ${clientState.getClientAddress()}`);
      clientState.setIncompletePacketBuffer(null);
      return;
    }

    const pid = reader.readUInt8();
    const size = reader.readUInt16BE();
    if (size < 2) {
      console.error(`❌ Invalid packet size (${size}). Dropping buffer for ${clientState.getClientAddress()}`);
      clientState.setIncompletePacketBuffer(null);
      return;
    }

    const totalLength = 5 + size; // Mark + PID + Size + (Sequence + Content)
    if (remaining < totalLength) {
      reader.setOffset(startOffset);
      break;
    }

    const sequence = reader.readUInt16BE();
    const contentLength = size - 2;
    const content = reader.subarray(reader.offset, reader.offset + contentLength);
    const header = { pid, size, sequence };

    switch (header.pid) {
      case 0x01:
        await receiveLogin(header, content, clientState);
        break;
      case 0x12:
        await receiveLocation(header, content, clientState);
        break;
      case 0x14:
        await receiveWarning(header, content, clientState);
        break;
      case 0x16:
        await receiveMessage(header, content, clientState);
        break;
      default:
        console.warn(`⚠️ Unhandled PID 0x${header.pid.toString(16).padStart(2, '0')} from ${clientState.getClientAddress()}`);
        break;
    }
  }

  const leftover = reader.offset < reader.length ? buffered.subarray(reader.offset) : null;
  clientState.setIncompletePacketBuffer(leftover?.length ? leftover : null);
}

export default handleData;
