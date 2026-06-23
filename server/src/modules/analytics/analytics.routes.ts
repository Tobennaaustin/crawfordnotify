import { Router } from 'express';
import { Permission } from '@crawfordnotify/shared';
import { analyticsController } from './analytics.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authorize } from '../../middlewares/authorize';

const router = Router();
router.get('/overview', authenticate, authorize(Permission.ANALYTICS_VIEW), analyticsController.overview);
export const analyticsRouter = router;
