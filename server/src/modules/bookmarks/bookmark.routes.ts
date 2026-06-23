import { Router } from 'express';
import { bookmarkController } from './bookmark.controller';
import { authenticate } from '../../middlewares/authenticate';

const router = Router();
router.get('/', authenticate, bookmarkController.listMine);
export const bookmarkRouter = router;
