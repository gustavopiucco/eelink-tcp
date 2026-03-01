import { deviceRepository, reportRepository } from "../models";
import { ConnectionStateManager } from "../utils/ConnectionStateManager";

export const processHardwareData = async (connectionState: ConnectionStateManager, batteryVoltage: number): Promise<void> => {
  if (!connectionState.isAuthenticated()) {
    console.warn(`⚠️ Received hardware data from unauthenticated client ${connectionState.getClientAddress()} (${connectionState.getClientId()}) - Ignoring`);
    return;
  }

  // Update connection state
  await connectionState.updateState({ batteryVoltage });

  // Save hardware record to MongoDB
  try {
    const device = await deviceRepository.findOne({ imei: connectionState.getImei()! });

    if (!device) {
      console.warn(`⚠️ Device with IMEI ${connectionState.getImei()} not found in database - Cannot save hardware data`);
      return;
    }

    await reportRepository.create({
      deviceId: device._id!,
      imei: connectionState.getImei()!,
      batteryVoltage,
    });

    console.log(`🔋 Hardware data saved for IMEI: ${connectionState.getImei()} (Battery Voltage: ${batteryVoltage} mV)`);
  } catch (error) {
    console.error('❌ Error saving hardware data to MongoDB:', error);
  }
};
