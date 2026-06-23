import { logger } from '../config/logger';
import { announcementRepository } from '../repositories/announcement.repository';
import { AnnouncementStatus } from '@crawfordnotify/shared';
import { announcementService } from '../modules/announcements/announcement.service';

const INTERVAL_MS = 30_000;

/**
 * Promotes due SCHEDULED announcements to PUBLISHED and fans them out.
 * A simple interval keeps the stack dependency-free; swap for a cron/queue
 * (BullMQ, Agenda) in production.
 */
export const startScheduler = (): NodeJS.Timeout => {
  logger.info('Announcement scheduler started');
  return setInterval(async () => {
    try {
      const due = await announcementRepository.findDueScheduled(new Date());
      for (const doc of due) {
        doc.status = AnnouncementStatus.PUBLISHED;
        doc.publishedAt = new Date();
        await doc.save();
        await announcementService.fanOut(doc);
        logger.info(`Scheduled announcement published: ${String(doc._id)}`);
      }
    } catch (err) {
      logger.error('Scheduler tick failed', err);
    }
  }, INTERVAL_MS);
};
