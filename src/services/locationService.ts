import { deviceRepository, locationRepository } from '../models';
import { LTENeighborCell, LTEServingCell, WiFiCell } from '../types';
import { ConnectionStateManager } from '../utils/ConnectionStateManager';

export const processLocationData = async (connectionState: ConnectionStateManager, time: number, mask: number, latitude: number | null, longitude: number | null, altitude: number | null, speed: number | null, course: number | null, satellites: number | null, rat: number | null, lteServingCell: LTEServingCell | null, lteNeighborCells: LTENeighborCell[], wifiCells: WiFiCell[]): Promise<void> => {
  if (!connectionState.isAuthenticated()) {
    console.warn(`⚠️ Received location data from unauthenticated client ${connectionState.getClientAddress()} (${connectionState.getClientId()}) - Ignoring`);
    return;
  }

  if (latitude == null || longitude == null)
    return;

  // Update connection state
  await connectionState.updateState({
    lastPosition: {
      time,
      mask,
      latitude,
      longitude,
      altitude,
      speed,
      course,
      satellites,
      rat,
      lteServingCell,
      lteNeighborCells,
      wifiCells,
    },
  });

  // Save location record to MongoDB
  try {
    const device = await deviceRepository.findOne({ imei: connectionState.getImei()! });

    if (!device) {
      console.warn(`⚠️ Device with IMEI ${connectionState.getImei()} not found in database - Cannot save location`);
      return;
    }

    if (latitude != null && longitude != null) {
      await locationRepository.create({
        deviceId: device._id!,
        imei: connectionState.getImei()!,
        latitude: parseFloat(latitude.toFixed(6)),
        longitude: parseFloat(longitude.toFixed(6)),
        altitude: altitude ?? undefined,
        speed: speed ?? undefined,
        course: course ?? undefined,
        satellites: satellites ?? undefined,
      });

      console.log(`📍 Location saved for IMEI: ${connectionState.getImei()} (${latitude}, ${longitude})`);
    }
  } catch (error) {
    console.error('❌ Error saving device state to MongoDB:', error);
  }
};
