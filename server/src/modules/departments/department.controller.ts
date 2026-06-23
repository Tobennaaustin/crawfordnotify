import { Request, Response } from 'express';
import { sendSuccess } from '../../common/responses/ApiResponse';
import { asyncHandler } from '../../common/utils/asyncHandler';
import { departmentService } from './department.service';

export const departmentController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    sendSuccess(res, { data: await departmentService.list() });
  }),
  create: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await departmentService.create(req.body), status: 201, message: 'Department created' });
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await departmentService.update(req.params.id, req.body), message: 'Department updated' });
  }),
  remove: asyncHandler(async (req: Request, res: Response) => {
    sendSuccess(res, { data: await departmentService.remove(req.params.id), message: 'Department removed' });
  }),
};
