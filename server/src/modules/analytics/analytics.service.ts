import { Types } from 'mongoose';
import { Permission, hasPermission, AnnouncementStatus } from '@crawfordnotify/shared';
import { AuthPrincipal } from '../../types/express';
import { AnnouncementModel } from '../../models';

/** Aggregate dashboard numbers for a sender (or platform-wide for moderators). */
export const analyticsService = {
  async overview(principal: AuthPrincipal) {
    const scope = hasPermission(principal.role, Permission.ANNOUNCEMENT_MODERATE)
      ? {}
      : { senderId: new Types.ObjectId(principal.id) };

    const [agg] = await AnnouncementModel.aggregate<{
      total: number;
      views: number;
      reads: number;
    }>([
      { $match: { ...scope, status: { $ne: AnnouncementStatus.ARCHIVED } } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          views: { $sum: '$viewCount' },
          reads: { $sum: '$readCount' },
        },
      },
    ]);

    const byCategory = await AnnouncementModel.aggregate<{ _id: string; count: number }>([
      { $match: { ...scope, status: { $ne: AnnouncementStatus.ARCHIVED } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    return {
      totalAnnouncements: agg?.total ?? 0,
      totalViews: agg?.views ?? 0,
      totalReads: agg?.reads ?? 0,
      byCategory: byCategory.map((c) => ({ category: c._id, count: c.count })),
    };
  },
};
