import { io, Socket } from 'socket.io-client';
import { ServerToClientEvents, ClientToServerEvents } from '@crawfordnotify/shared';

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppSocket | null = null;

/** Opens (or re-opens) the authenticated realtime connection. */
export const connectSocket = (token: string): AppSocket => {
  if (socket) socket.disconnect();
  socket = io({ auth: { token }, transports: ['websocket'], autoConnect: true });
  return socket;
};

export const getSocket = (): AppSocket | null => socket;

export const disconnectSocket = (): void => {
  socket?.disconnect();
  socket = null;
};
