import type { ConnectionStateManager } from '../utils/ConnectionStateManager';
import type { ConnectedClientsManager } from '../utils/ConnectedClientsManager';

/**
 * Handles new client connection
 * @param {ConnectionStateManager} clientState - Client state manager
 * @param {ConnectedClientsManager} clientsManager - Connected clients manager
 */
export function handleConnection(clientState: ConnectionStateManager, clientsManager: ConnectedClientsManager): void {
  console.log(`✅ Client connected: ${clientState.getClientAddress()} (${clientState.getClientId()})`);
  console.log(`📊 Total connected clients: ${clientsManager.getConnectedClientsCount()}`);
}

export default handleConnection;