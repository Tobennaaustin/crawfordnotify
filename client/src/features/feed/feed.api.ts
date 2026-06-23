import {
  AnnouncementDTO,
  ApiMeta,
  ReactionType,
  AnnouncementCategory,
} from '@crawfordnotify/shared';
import { api, unwrap } from '../../lib/api';

export interface FeedFilters {
  category?: AnnouncementCategory;
  q?: string;
  senderId?: string;
  departmentId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface Page {
  items: AnnouncementDTO[];
  meta: ApiMeta;
}

export interface ReactionResult {
  announcementId: string;
  reactionCounts: Record<ReactionType, number>;
  totalReactions: number;
  viewerReaction: ReactionType | null;
}

const toPage = (res: { data: { data: AnnouncementDTO[]; meta: ApiMeta } }): Page => ({
  items: res.data.data,
  meta: res.data.meta,
});

export const feedApi = {
  list: (filters: FeedFilters) => api.get('/announcements', { params: filters }).then(toPage),
  bookmarks: () => api.get('/bookmarks', { params: { limit: 30 } }).then(toPage),
  getOne: (id: string) => api.get(`/announcements/${id}`).then(unwrap<AnnouncementDTO>),
  react: (id: string, type: ReactionType) =>
    api.post(`/announcements/${id}/reactions`, { type }).then(unwrap<ReactionResult>),
  bookmark: (id: string) =>
    api.post(`/announcements/${id}/bookmark`).then(unwrap<{ announcementId: string; bookmarked: boolean }>),
  view: (id: string) => api.post(`/announcements/${id}/view`).then(unwrap),
};
