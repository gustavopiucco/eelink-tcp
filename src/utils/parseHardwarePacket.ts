import { processHardwareData } from '../services/hardwareService';
import { BufferReader } from './BufferReader';
import type { ConnectionStateManager } from './ConnectionStateManager';

/**
 * Parses hardware data from a buffer
 * @param {BufferReader} reader - Buffer reader instance
 * @param {ConnectionStateManager} connectionState - Optional client state for side effects
 * @returns {void}
 */
export async function parseHardwarePacket(reader: BufferReader, connectionState: ConnectionStateManager): Promise<void> {
  reader.skip(2); // Device status 3.5 STATUS
  const batteryVoltage = reader.readUInt16BE(); // Battery Voltage

  console.log(`🔋 Battery Voltage: ${batteryVoltage} mV for device with IMEI: ${connectionState.getImei()}`);

  reader.skip(17) // Other hardware data. 3.7 HARDWARE

  await processHardwareData(connectionState, batteryVoltage);
}

export default parseHardwarePacket;
