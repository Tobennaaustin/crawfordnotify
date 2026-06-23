import { Router } from 'express';
import { Permission } from '@crawfordnotify/shared';
import { departmentController } from './department.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { validate } from '../../middlewares/validate';
import { createDepartmentSchema, updateDepartmentSchema } from './department.validation';

const router = Router();

router.get('/', departmentController.list);
router.post(
  '/',
  authenticate,
  authorize(Permission.DEPARTMENT_MANAGE),
  validate({ body: createDepartmentSchema }),
  departmentController.create,
);
router.patch(
  '/:id',
  authenticate,
  authorize(Permission.DEPARTMENT_MANAGE),
  validate({ body: updateDepartmentSchema }),
  departmentController.update,
);
router.delete('/:id', authenticate, authorize(Permission.DEPARTMENT_MANAGE), departmentController.remove);

export const departmentRouter = router;
