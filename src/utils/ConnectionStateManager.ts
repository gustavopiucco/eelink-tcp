import { Socket } from 'net';
import type { ConnectionState } from '../types/index';

export type ConnectionStateManager = {
  getState(): ConnectionState;
  getSocket(): Socket;
  getClientAddress(): string;
  getClientId(): string;
  getImei(): string | null;
  getIncompletePacketBuffer(): Buffer | null;
  setIncompletePacketBuffer(buffer: Buffer | null): void;
  isAuthenticated(): boolean;
  updateState(updates: Partial<ConnectionState>): Promise<void>;
};

const createConnectionStateManager = (clientId: string, clientAddress: string, socket: Socket,): ConnectionStateManager => {
  let incompletePacketBuffer: Buffer | null = null;

  let connectionState: ConnectionState = {
    clientId,
    clientAddress,
    isAuthenticated: false,
    imei: null,
    rat: null,
    batteryVoltage: null,
    deviceInfo: {
      language: null,
      timezone: null,
      systemVersion: null,
      appVersion: null,
      psVersion: null,
      psOriginalSize: null,
      psCompressedSize: null,
      psChecksum: null,
    },
    lastPosition: null,
    lastActivity: new Date(),
    connectedAt: new Date(),
  };

  const getState = (): ConnectionState => connectionState;
  const getSocket = (): Socket => socket;
  const getClientAddress = (): string => connectionState.clientAddress;
  const getClientId = (): string => connectionState.clientId;
  const getImei = (): string | null => connectionState.imei;
  const getIncompletePacketBuffer = (): Buffer | null => incompletePacketBuffer;
  const isAuthenticated = (): boolean => connectionState.isAuthenticated;

  const setIncompletePacketBuffer = (buffer: Buffer | null): void => {
    incompletePacketBuffer = buffer;
  };

  const updateState = async (updates: Partial<ConnectionState>): Promise<void> => {
    connectionState = { ...connectionState, ...updates, lastActivity: new Date() };
  };

  return {
    getState,
    getSocket,
    getClientAddress,
    getClientId,
    getImei,
    getIncompletePacketBuffer,
    setIncompletePacketBuffer,
    isAuthenticated,
    updateState,
  };
};

export default createConnectionStateManager;
