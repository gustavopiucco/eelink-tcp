import { Socket } from 'net';
import createConnectionStateManager, { type ConnectionStateManager } from './ConnectionStateManager';

export type ConnectedClientsManager = {
  addClient(clientId: string, clientAddress: string, socket: Socket): ConnectionStateManager;
  getClient(clientId: string): ConnectionStateManager | null;
  hasClient(clientId: string): boolean;
  removeClient(clientId: string): boolean;
  getAllClients(): ConnectionStateManager[];
  getAuthenticatedClients(): ConnectionStateManager[];
  getConnectedClientsCount(): number;
  getAuthenticatedClientsCount(): number;
  clearAllClients(): void;
  printClientsInfo(): void;
};

const createConnectedClientsManager = (): ConnectedClientsManager => {
  const clients: Map<string, ConnectionStateManager> = new Map();

  /**
   * Creates and stores a new client state manager.
   * @param {string} clientId - Unique client identifier (UUID)
   * @param {string} clientAddress - Client address (IP:Port)
   * @param {Socket} socket - Client socket
   * @returns {ConnectionStateManager} Connection state manager
   */
  const addClient = (clientId: string, clientAddress: string, socket: Socket): ConnectionStateManager => {
    const clientState = createConnectionStateManager(clientId, clientAddress, socket);
    clients.set(clientId, clientState);
    return clientState;
  };

  /**
   * Retrieves a client's state manager.
   * @param {string} clientId - Client unique identifier
   * @returns {ConnectionStateManager | null} State manager or null
   */
  const getClient = (clientId: string): ConnectionStateManager | null => {
    return clients.get(clientId) ?? null;
  };

  /**
   * Checks if a client exists.
   * @param {string} clientId - Client unique identifier
   * @returns {boolean} true if the client exists
   */
  const hasClient = (clientId: string): boolean => clients.has(clientId);

  /**
   * Removes a client from the manager (disconnect).
   * @param {string} clientId - Client unique identifier
   * @returns {boolean} true if removed, false if it did not exist
   */
  const removeClient = (clientId: string): boolean => clients.delete(clientId);

  /**
   * Retrieves all connected clients.
   * @returns {ConnectionStateManager[]} Array of all clients
   */
  const getAllClients = (): ConnectionStateManager[] => Array.from(clients.values());

  /**
   * Retrieves the list of authenticated clients.
   * @returns {ConnectionStateManager[]} Array of authenticated clients
   */
  const getAuthenticatedClients = (): ConnectionStateManager[] =>
    getAllClients().filter((client) => client.getState().isAuthenticated);

  /**
   * Gets the total number of connected clients.
   * @returns {number} Number of connected clients
   */
  const getConnectedClientsCount = (): number => clients.size;

  /**
   * Gets the number of authenticated clients.
   * @returns {number} Number of authenticated clients
   */
  const getAuthenticatedClientsCount = (): number => getAuthenticatedClients().length;

  /**
   * Clears all clients (useful for tests or shutdown).
   */
  const clearAllClients = (): void => {
    clients.clear();
  };

  /**
   * Prints information for all clients (for debugging).
   */
  const printClientsInfo = (): void => {
    console.log(`\n📊 Total Clients: ${getConnectedClientsCount()}`);
    console.log(`✅ Authenticated: ${getAuthenticatedClientsCount()}\n`);

    for (const clientStateManager of clients.values()) {
      const clientState = clientStateManager.getState();
      console.log(`📍 ${clientState.clientAddress}`);
      console.log(`   - Authenticated: ${clientState.isAuthenticated}`);
      console.log(`   - IMEI: ${clientState.imei || 'N/A'}`);
      console.log(`   - Last Activity: ${clientState.lastActivity.toLocaleString('en-US')}`);
      console.log(
        `   - Connected for: ${Math.round((new Date().getTime() - clientState.connectedAt.getTime()) / 1000)}s\n`
      );
    }
  };

  return {
    addClient,
    getClient,
    hasClient,
    removeClient,
    getAllClients,
    getAuthenticatedClients,
    getConnectedClientsCount,
    getAuthenticatedClientsCount,
    clearAllClients,
    printClientsInfo,
  };
};

export default createConnectedClientsManager(); // Exporting an instance of the manager as a singleton
