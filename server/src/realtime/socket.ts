import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  SocketData,
} from '@crawfordnotify/shared';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { verifyAccessToken } from '../common/utils/jwt';
import { UserModel } from '../models';
import { userRoom, deptRoom, roleRoom, ALL_ROOM } from './rooms';

type AppServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>;

let io: AppServer | null = null;

export const initSocket = (httpServer: HttpServer): AppServer => {
  io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(
    httpServer,
    { cors: { origin: env.CLIENT_URL, credentials: true } },
  );

  // Authenticate the socket using the same JWT as the REST layer.
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) return next(new Error('Authentication required'));
      const payload = verifyAccessToken(token);
      const user = await UserModel.findById(payload.sub).select('role departmentIds').lean();
      if (!user) return next(new Error('User not found'));
      socket.data.userId = String(user._id);
      socket.data.role = user.role;
      socket.data.departmentIds = (user.departmentIds ?? []).map(String);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const { userId, role, departmentIds } = socket.data;
    socket.join(userRoom(userId));
    socket.join(roleRoom(role));
    socket.join(ALL_ROOM);
    departmentIds.forEach((id) => socket.join(deptRoom(id)));
    logger.debug(`Socket connected: ${userId} (${role})`);

    socket.on('disconnect', () => logger.debug(`Socket disconnected: ${userId}`));
  });

  logger.info('Socket.io initialized');
  return io;
};

export const getIO = (): AppServer => {
  if (!io) throw new Error('Socket.io has not been initialized');
  return io;
};
