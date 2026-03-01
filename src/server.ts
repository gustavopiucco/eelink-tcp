import net from 'net';
import { v4 as uuidv4 } from 'uuid';
import { config as loadEnv } from 'dotenv';
import { handleConnection } from './handlers/connection';
import { handleData } from './handlers/data';
import { handleEnd } from './handlers/end';
import { handleError } from './handlers/error';
import connectedClientsManager from './utils/ConnectedClientsManager';

// Load environment variables from .env.local in development
if (process.env.NODE_ENV !== 'production') {
  loadEnv({ path: '.env.local' });
}

const PORT: number = 3000;
const HOST: string = '0.0.0.0';

const server = net.createServer((socket: net.Socket) => {
  socket.setTimeout(300000); // 5 minutes inactivity timeout

  const clientId = uuidv4();
  const clientAddress = `${socket.remoteAddress}:${socket.remotePort}`;
  const clientState = connectedClientsManager.addClient(clientId, clientAddress, socket);
  handleConnection(clientState, connectedClientsManager);

  socket.on('data', async (data: Buffer) => {
    await handleData(data, clientState);
  });

  socket.on('timeout', () => {
    console.warn(`⏰ Connection timed out for ${clientState.getClientAddress()} (${clientState.getClientId()})`);
    socket.end();
  });

  socket.on('end', async () => {
    await handleEnd(clientState, connectedClientsManager);
  });

  // Ensure we always clean up state even when the socket is destroyed due to invalid data
  socket.on('close', async () => {
    await handleEnd(clientState, connectedClientsManager);
  });

  socket.on('error', (err: Error) => {
    handleError(err, clientState);
  });
});

async function startServer() {
  try {
    server.listen(PORT, HOST, () => {
      console.log(`🚀 TCP server started at ${HOST}:${PORT}`);
      console.log('Waiting for connections...');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

server.on('error', (err: Error) => {
  console.error('Server error:', err);
  process.exit(1);
});

process.on('SIGINT', async () => {
  console.log('⛔ Shutting down server...');
  connectedClientsManager.clearAllClients();

  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

startServer();
