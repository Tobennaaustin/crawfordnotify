import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { announcementService } from './announcement.service';

export const announcementController = {
  create: asyncHandler(async (req: Request, res: Response) => {
    const result = await announcementService.create(req.user!.id, req.body);
    sendSuccess(res, { data: result, status: 201, message: 'Announcement published' });
  }),

  feed: asyncHandler(async (req: Request, res: Response) => {
    const { data, meta } = await announcementService.feed(req.user!.id, req.query);
    sendSuccess(res, { data, meta });
  }),

  getOne: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await announcementService.getOne(req.user!.id, req.params.id) });
  }),

  update: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await announcementService.update(req.params.id, req.user!, req.body), message: 'Announcement updated' });
  }),

  remove: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await announcementService.remove(req.params.id, req.user!), message: 'Announcement archived' });
  }),

  markViewed: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await announcementService.markViewed(req.params.id, req.user!.id) });
  }),

  analytics: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await announcementService.analytics(req.params.id, req.user!) });
  }),
};
