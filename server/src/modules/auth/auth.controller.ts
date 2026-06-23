import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { authService } from './auth.service';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body);
    sendSuccess(res, { data: result, message: 'Account created', status: 201 });
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body);
    sendSuccess(res, { data: result, message: 'Signed in' });
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.refresh(req.body.refreshToken);
    sendSuccess(res, { data: result, message: 'Token refreshed' });
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.me(req.user!.id);
    sendSuccess(res, { data: result });
  }),
};
