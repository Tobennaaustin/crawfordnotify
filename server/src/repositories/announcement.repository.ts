import { FilterQuery } from 'mongoose';
import { AnnouncementStatus } from '@crawfordnotify/shared';
import { BaseRepository } from './BaseRepository';
import { AnnouncementModel, AnnouncementDoc } from '../models';

class AnnouncementRepository extends BaseRepository<AnnouncementDoc> {
  constructor() {
    super(AnnouncementModel);
  }

  async paginate(
    filter: FilterQuery<AnnouncementDoc>,
    skip: number,
    limit: number,
  ): Promise<{ items: AnnouncementDoc[]; total: number }> {
    const published: FilterQuery<AnnouncementDoc> = {
      status: AnnouncementStatus.PUBLISHED,
      ...filter,
    };
    const [items, total] = await Promise.all([
      this.model.find(published).sort({ publishedAt: -1 }).skip(skip).limit(limit).exec(),
      this.model.countDocuments(published).exec(),
    ]);
    return { items, total };
  }

  incrementReactions(
    announcementId: string,
    reactionCounts: Record<string, number>,
  ): Promise<AnnouncementDoc | null> {
    return this.model
      .findByIdAndUpdate(announcementId, { reactionCounts }, { new: true })
      .exec();
  }

  findDueScheduled(now: Date): Promise<AnnouncementDoc[]> {
    return this.model
      .find({ status: AnnouncementStatus.SCHEDULED, publishAt: { $lte: now } })
      .exec();
  }
}

export const announcementRepository = new AnnouncementRepository();
