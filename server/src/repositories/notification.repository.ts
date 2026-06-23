import { BaseRepository } from './BaseRepository';
import { NotificationModel, NotificationDoc } from '../models';

class NotificationRepository extends BaseRepository<NotificationDoc> {
  constructor() {
    super(NotificationModel);
  }

  listForUser(userId: string, skip: number, limit: number) {
    return Promise.all([
      this.model.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      this.model.countDocuments({ userId }).exec(),
    ]).then(([items, total]) => ({ items, total }));
  }

  unreadCount(userId: string): Promise<number> {
    return this.model.countDocuments({ userId, isRead: false }).exec();
  }

  markRead(id: string, userId: string): Promise<NotificationDoc | null> {
    return this.model
      .findOneAndUpdate({ _id: id, userId }, { isRead: true, readAt: new Date() }, { new: true })
      .exec();
  }

  markAllRead(userId: string): Promise<void> {
    return this.model
      .updateMany({ userId, isRead: false }, { isRead: true, readAt: new Date() })
      .exec()
      .then(() => undefined);
  }

  insertMany(docs: { userId: string; announcementId: string }[]): Promise<NotificationDoc[]> {
    return this.model.insertMany(docs) as unknown as Promise<NotificationDoc[]>;
  }
}

export const notificationRepository = new NotificationRepository();
