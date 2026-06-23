import { BaseRepository } from './BaseRepository';
import { BookmarkModel, BookmarkDoc } from '../models';

class BookmarkRepository extends BaseRepository<BookmarkDoc> {
  constructor() {
    super(BookmarkModel);
  }

  findForViewer(announcementId: string, userId: string): Promise<BookmarkDoc | null> {
    return this.model.findOne({ announcementId, userId }).exec();
  }

  async bookmarkedIds(userId: string, announcementIds: string[]): Promise<Set<string>> {
    const rows = await this.model
      .find({ userId, announcementId: { $in: announcementIds } })
      .select('announcementId')
      .lean();
    return new Set(rows.map((r) => String(r.announcementId)));
  }

  toggle(announcementId: string, userId: string): Promise<boolean> {
    return this.findForViewer(announcementId, userId).then(async (existing) => {
      if (existing) {
        await this.model.deleteOne({ _id: existing._id });
        return false;
      }
      await this.model.create({ announcementId, userId });
      return true;
    });
  }
}

export const bookmarkRepository = new BookmarkRepository();
