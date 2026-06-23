import { resolvePagination, buildMeta } from '../../common/utils/pagination';
import { ApiError } from '../../common/errors/ApiError';
import { notificationRepository } from '../../repositories/notification.repository';
import { NotificationModel } from '../../models';

export interface NotificationItem {
  id: string;
  announcementId: string | null;
  title: string;
  category: string | null;
  senderName: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationService = {
  async list(userId: string, query: { page?: string; limit?: string }) {
    const { page, limit, skip } = resolvePagination(query);
    const [docs, total] = await Promise.all([
      NotificationModel.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'announcementId',
          select: 'title category senderId',
          populate: { path: 'senderId', select: 'fullName' },
        })
        .lean(),
      NotificationModel.countDocuments({ userId }),
    ]);

    const items: NotificationItem[] = docs.map((d) => {
      const ann = d.announcementId as unknown as
        | { _id: unknown; title?: string; category?: string; senderId?: { fullName?: string } }
        | null;
      return {
        id: String(d._id),
        announcementId: ann ? String(ann._id) : null,
        title: ann?.title ?? 'Announcement',
        category: ann?.category ?? null,
        senderName: ann?.senderId?.fullName ?? 'CrawfordNotify',
        isRead: d.isRead,
        createdAt: (d as unknown as { createdAt: Date }).createdAt.toISOString(),
      };
    });

    return { items, meta: buildMeta(page, limit, total) };
  },

  unreadCount(userId: string) {
    return notificationRepository.unreadCount(userId).then((count) => ({ count }));
  },

  async markRead(id: string, userId: string) {
    const doc = await notificationRepository.markRead(id, userId);
    if (!doc) throw ApiError.notFound('Notification not found');
    return { id, isRead: true };
  },

  async markAllRead(userId: string) {
    await notificationRepository.markAllRead(userId);
    return { ok: true };
  },
};
