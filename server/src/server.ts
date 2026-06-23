import { createServer } from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase, disconnectDatabase } from './config/database';
import { initSocket } from './realtime/socket';
import { startScheduler } from './jobs/scheduler';

const bootstrap = async (): Promise<void> => {
  await connectDatabase();

  const app = createApp();
  const httpServer = createServer(app);
  initSocket(httpServer);
  const scheduler = startScheduler();

  httpServer.listen(env.PORT, () => {
    logger.info(`CrawfordNotify API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`${signal} received, shutting down`);
    clearInterval(scheduler);
    httpServer.close();
    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
};

bootstrap().catch((err) => {
  logger.error('Failed to start server', err);
  process.exit(1);
});
