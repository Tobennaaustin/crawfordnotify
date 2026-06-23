import { Router } from 'express';
import { Permission } from '@crawfordnotify/shared';
import { userController } from './user.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';
import { validate } from '../../middlewares/validate';
import { createSenderSchema, fcmTokenSchema, assignDepartmentsSchema } from './user.validation';

const router = Router();

router.use(authenticate);

router.post('/me/fcm-token', validate({ body: fcmTokenSchema }), userController.registerFcmToken);

router.get('/', authorize(Permission.USER_MANAGE), userController.list);
router.post('/', authorize(Permission.USER_MANAGE), validate({ body: createSenderSchema }), userController.createSender);
router.post('/:id/verify', authorize(Permission.USER_VERIFY), userController.verify);
router.post(
  '/:id/departments',
  authorize(Permission.USER_MANAGE),
  validate({ body: assignDepartmentsSchema }),
  userController.assignDepartments,
);

export const userRouter = router;
