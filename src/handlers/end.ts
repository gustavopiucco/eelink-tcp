import type { ConnectionStateManager } from '../utils/ConnectionStateManager';
import type { ConnectedClientsManager } from '../utils/ConnectedClientsManager';
import { authenticationRepository } from '../models';

export async function handleEnd(clientState: ConnectionStateManager, clientsManager: ConnectedClientsManager): Promise<void> {
  const clientId = clientState.getClientId();
  const clientAddress = clientState.getClientAddress();
  const imei = clientState.getImei();

  if (!clientsManager.hasClient(clientId)) return;

  console.log(`🔴 Client ${clientAddress} (${clientId}) with IMEI ${imei} disconnected`);

  if (!imei) {
    clientsManager.removeClient(clientId);
    console.log(`📊 Total connected clients: ${clientsManager.getConnectedClientsCount()}`);
    return;
  }

  try {
    const logoutTime = new Date();
    await authenticationRepository.updateOne(
      { clientId },
      {
        isActive: false,
        logoutTime,
      },
    );
  } catch (error) {
    console.error('❌ Error updating authentication record:', error);
  }

  clientsManager.removeClient(clientId);
  console.log(`📊 Total connected clients: ${clientsManager.getConnectedClientsCount()}`);
}

export default handleEnd;
