import { AnnouncementDTO, CreateAnnouncementRequest } from '@crawfordnotify/shared';
import { api, unwrap } from '../../lib/api';

export const announcementsApi = {
  create: (payload: CreateAnnouncementRequest) =>
    api.post('/announcements', payload).then(unwrap<AnnouncementDTO>),
};
