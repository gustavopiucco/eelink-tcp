import { BufferReader } from './BufferReader';
import type { ConnectionStateManager } from './ConnectionStateManager';
import type { LTEServingCell, LTENeighborCell, WiFiCell } from '../types/index';
import { processLocationData } from '../services/locationService';

/**
 * Parses position data from a buffer
 * @param {BufferReader} reader - Buffer reader instance
 * @param {ConnectionStateManager} connectionState - Optional client state for side effects
 * @returns {void}
 */
export async function parsePositionPacket(reader: BufferReader, connectionState: ConnectionStateManager): Promise<void> {
  const time = reader.readUInt32BE(); // Timestamp
  const mask = reader.readUInt8(); // Warning Mask
  let latitude: number | null = null;
  let longitude: number | null = null;
  let altitude: number | null = null;
  let speed: number | null = null;
  let course: number | null = null;
  let satellites: number | null = null;
  let rat: number | null = null;
  let lteServingCell: LTEServingCell | null = null;
  let lteNeighborCells: LTENeighborCell[] = [];
  let wifiCells: WiFiCell[] = [];

  const bit0 = (mask & (1 << 0)) !== 0;
  const bit1 = (mask & (1 << 1)) !== 0;
  const bit2 = (mask & (1 << 2)) !== 0;
  const bit3 = (mask & (1 << 3)) !== 0;
  const bit4 = (mask & (1 << 4)) !== 0;
  const bit5 = (mask & (1 << 5)) !== 0;
  const bit6 = (mask & (1 << 6)) !== 0;
  const bit7 = (mask & (1 << 7)) !== 0;

  if (bit0) { // Position data is present
    const latitudeRaw = reader.readInt32BE(); // Latitude (raw)
    const longitudeRaw = reader.readInt32BE(); // Longitude (raw)
    altitude = reader.readInt16BE(); // Altitude
    speed = reader.readUInt16BE(); // Speed
    course = reader.readUInt16BE(); // Course
    satellites = reader.readUInt8(); // Number of Satellites

    // Convert from 1/500" to degrees
    // Range: -162000000 to 162000000 (lat) → -90.0 to 90.0 degrees
    // Range: -324000000 to 324000000 (lon) → -180.0 to 180.0 degrees
    // Formula: degrees = rawValue / 1800000 (since 1 degree = 3600 arcseconds, and values are in 1/500")
    latitude = latitudeRaw / 1800000;
    longitude = longitudeRaw / 1800000;
  }

  if (bit1) {
    reader.skip(11);
  }

  if (bit2) {
    reader.skip(7);
  }

  if (bit3) {
    reader.skip(7);
  }

  if (bit4) {
    reader.skip(7);
  }

  if (bit5) {
    reader.skip(7);
  }

  if (bit6) {
    reader.skip(7);
  }

  if (bit7) {
    rat = reader.readUInt8(); // RAT (1 byte)

    console.log(`📡 Radio Access Technology: ${rat}`);

    const noc = reader.readUInt8(); // NoC (1 byte) - Number of cells

    // Extract lteCount and wifiCount from NoC
    const lteCount = noc & 0x07; // bits 2~0: Number of LTE cells
    const wifiCount = (noc >> 3) & 0x0f; // bits 6~3: Number of WiFi hotspots

    const lteServingBytes = lteCount > 0 ? 19 : 0;
    const lteNeighborBytes = lteCount > 0 ? (lteCount - 1) * 5 : 0;
    const wifiBytes = wifiCount * 7;
    const extBytes = 2 + lteServingBytes + lteNeighborBytes + wifiBytes;

    // We already consumed RAT and NoC (2 bytes). Skip the remaining EXT bytes.
    const remainingExtBytes = extBytes - 2;
    if (remainingExtBytes > 0) {
      reader.skip(remainingExtBytes);
    }
  }

  console.log(`📍 Position: Latitude ${latitude}, Longitude ${longitude}`);

  await processLocationData(connectionState, time, mask, latitude, longitude, altitude, speed, course, satellites, rat, lteServingCell, lteNeighborCells, wifiCells);
}

export default parsePositionPacket;
