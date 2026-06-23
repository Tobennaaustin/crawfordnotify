import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { reactionService } from './reaction.service';

export const reactionController = {
  react: asyncHandler(async (req: Request, res: Response) => {
    const result = await reactionService.react(req.params.id, req.user!.id, req.body.type);
    sendSuccess(res, { data: result });
  }),
};
