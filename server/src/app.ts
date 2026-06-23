import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env, isProd } from './config/env';
import { sendSuccess } from './common/responses/ApiResponse';
import { notFound } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { userRouter } from './modules/users/user.routes';
import { departmentRouter } from './modules/departments/department.routes';
import { announcementRouter } from './modules/announcements/announcement.routes';
import { bookmarkRouter } from './modules/bookmarks/bookmark.routes';
import { notificationRouter } from './modules/notifications/notification.routes';
import { analyticsRouter } from './modules/analytics/analytics.routes';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan(isProd ? 'combined' : 'dev'));

  app.get('/api/health', (_req, res) => {
    sendSuccess(res, { data: { status: 'ok', time: new Date().toISOString() } });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/users', userRouter);
  app.use('/api/departments', departmentRouter);
  app.use('/api/announcements', announcementRouter);
  app.use('/api/bookmarks', bookmarkRouter);
  app.use('/api/notifications', notificationRouter);
  app.use('/api/analytics', analyticsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
