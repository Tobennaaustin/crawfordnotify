import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { notificationService } from './notification.service';

export const notificationController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await notificationService.list(req.user!.id, req.query as { page?: string });
    sendSuccess(res, { data: items, meta });
  }),
  unreadCount: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await notificationService.unreadCount(req.user!.id) });
  }),
  markRead: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await notificationService.markRead(req.params.id, req.user!.id) });
  }),
  markAllRead: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await notificationService.markAllRead(req.user!.id) });
  }),
};
