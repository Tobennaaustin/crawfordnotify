import { resolvePagination, buildMeta } from '../../common/utils/pagination';
import { bookmarkRepository } from '../../repositories/bookmark.repository';
import { BookmarkModel, AnnouncementModel } from '../../models';
import { announcementService } from '../announcements/announcement.service';

export const bookmarkService = {
  async toggle(announcementId: string, userId: string) {
    const bookmarked = await bookmarkRepository.toggle(announcementId, userId);
    return { announcementId, bookmarked };
  },

  async listMine(userId: string, query: { page?: string; limit?: string }) {
    const { page, limit, skip } = resolvePagination(query);
    const [bookmarks, total] = await Promise.all([
      BookmarkModel.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      BookmarkModel.countDocuments({ userId }),
    ]);
    const ids = bookmarks.map((b) => String(b.announcementId));
    const docs = await AnnouncementModel.find({ _id: { $in: ids } });
    const order = new Map(ids.map((id, i) => [id, i]));
    docs.sort((a, b) => (order.get(String(a._id)) ?? 0) - (order.get(String(b._id)) ?? 0));
    const data = await announcementService.presentMany(docs, userId);
    return { data, meta: buildMeta(page, limit, total) };
  },
};
