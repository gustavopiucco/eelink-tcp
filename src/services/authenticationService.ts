import { deviceRepository, authenticationRepository } from '../models';
import type { DeviceInfo } from '../types';
import { ConnectionStateManager } from '../utils/ConnectionStateManager';

export const authenticate = async (connectionState: ConnectionStateManager, imei: string, deviceInfo: DeviceInfo): Promise<void> => {
  try {
    const device = await deviceRepository.findOne({ imei });
    if (!device) {
      console.log(`❌🔍 Device with IMEI ${imei} not found in the database.`);
      return;
    }

    //Update connection state
    await connectionState.updateState({
      imei,
      deviceInfo: deviceInfo,
      isAuthenticated: true,
    });

    // Save authentication record to MongoDB
    await authenticationRepository.create({
      deviceId: device._id!,
      imei,
      clientId: connectionState.getClientId(),
      clientAddress: connectionState.getClientAddress(),
      deviceInfo: deviceInfo,
      isActive: true,
    });

    console.log(`💾 Authentication saved for IMEI: ${imei}`);
  } catch (error) {
    console.error('❌ Error saving authentication to MongoDB:', error);
  }
};
