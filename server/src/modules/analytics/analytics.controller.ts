import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { analyticsService } from './analytics.service';

export const analyticsController = {
  overview: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await analyticsService.overview(req.user!) });
  }),
};
