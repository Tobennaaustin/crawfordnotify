import { Router } from 'express';
import { Permission } from '@crawfordnotify/shared';
import { announcementController } from './announcement.controller';
import { reactionController } from '../reactions/reaction.controller';
import { bookmarkController } from '../bookmarks/bookmark.controller';
import { authenticate } from '../../middlewares/authenticate';
import { authorize, requireVerified } from '../../middlewares/authorize';
import { validate } from '../../middlewares/validate';
import {
  createAnnouncementSchema,
  updateAnnouncementSchema,
  reactSchema,
  feedQuerySchema,
} from './announcement.validation';

const router = Router();
router.use(authenticate);

// Read + react (every authenticated user, including students)
router.get('/', validate({ query: feedQuerySchema }), announcementController.feed);
router.get('/:id', announcementController.getOne);
router.post('/:id/view', announcementController.markViewed);
router.post(
  '/:id/reactions',
  authorize(Permission.ANNOUNCEMENT_REACT),
  validate({ body: reactSchema }),
  reactionController.react,
);
router.post('/:id/bookmark', authorize(Permission.ANNOUNCEMENT_BOOKMARK), bookmarkController.toggle);

// Publish + manage (verified senders only)
router.post(
  '/',
  authorize(Permission.ANNOUNCEMENT_CREATE),
  requireVerified,
  validate({ body: createAnnouncementSchema }),
  announcementController.create,
);
router.patch(
  '/:id',
  authorize(Permission.ANNOUNCEMENT_EDIT),
  validate({ body: updateAnnouncementSchema }),
  announcementController.update,
);
router.delete('/:id', authorize(Permission.ANNOUNCEMENT_DELETE), announcementController.remove);
router.get('/:id/analytics', authorize(Permission.ANALYTICS_VIEW), announcementController.analytics);

export const announcementRouter = router;
