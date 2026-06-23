import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { bookmarkService } from './bookmark.service';

export const bookmarkController = {
  toggle: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await bookmarkService.toggle(req.params.id, req.user!.id) });
  }),
  listMine: asyncHandler(async (req: Request, res: Response) => {
    const { data, meta } = await bookmarkService.listMine(req.user!.id, req.query as { page?: string });
    sendSuccess(res, { data, meta });
  }),
};
