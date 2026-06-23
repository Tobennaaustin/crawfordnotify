import { Request, Response } from 'express';
import { Role } from '@crawfordnotify/shared';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { userService } from './user.service';

export const userController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const { items, meta } = await userService.list(req.query as { role?: Role });
    sendSuccess(res, { data: items, meta });
  }),
  createSender: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await userService.createSender(req.body), status: 201, message: 'Sender account created' });
  }),
  verify: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await userService.verify(req.params.id), message: 'User verified' });
  }),
  assignDepartments: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await userService.assignDepartments(req.params.id, req.body.departmentIds), message: 'Departments updated' });
  }),
  registerFcmToken: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await userService.registerFcmToken(req.user!.id, req.body.token) });
  }),
};
