import type { ConnectionStateManager } from '../utils/ConnectionStateManager';

/**
 * Handles client connection errors
 * @param {Error} err - Error occurred
 * @param {ConnectionStateManager} clientState - Client state manager
 */
export function handleError(err: Error, clientState: ConnectionStateManager): void {
  console.error(`⚠️ Error (${clientState.getClientAddress()}): ${err.message}`);
}

export default handleError;
