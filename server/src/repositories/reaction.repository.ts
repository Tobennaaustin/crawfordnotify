import { Types } from 'mongoose';
import { ReactionType, ReactionCounts } from '@crawfordnotify/shared';
import { BaseRepository } from './BaseRepository';
import { ReactionModel, ReactionDoc } from '../models';
import { zeroReactions } from '../models/Announcement';

class ReactionRepository extends BaseRepository<ReactionDoc> {
  constructor() {
    super(ReactionModel);
  }

  findForViewer(announcementId: string, userId: string): Promise<ReactionDoc | null> {
    return this.model.findOne({ announcementId, userId }).exec();
  }

  upsert(announcementId: string, userId: string, type: ReactionType): Promise<ReactionDoc | null> {
    return this.model
      .findOneAndUpdate(
        { announcementId, userId },
        { type },
        { new: true, upsert: true },
      )
      .exec();
  }

  remove(announcementId: string, userId: string): Promise<ReactionDoc | null> {
    return this.model.findOneAndDelete({ announcementId, userId }).exec();
  }

  /** Recomputes the per-type tally for an announcement from source rows. */
  async tally(announcementId: string): Promise<ReactionCounts> {
    const rows = await this.model.aggregate<{ _id: ReactionType; count: number }>([
      { $match: { announcementId: new Types.ObjectId(announcementId) } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]);
    const counts = zeroReactions();
    for (const row of rows) counts[row._id] = row.count;
    return counts;
  }
}

export const reactionRepository = new ReactionRepository();
