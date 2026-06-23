import { api, unwrap } from '../../lib/api';

export interface NotificationItem {
  id: string;
  announcementId: string | null;
  title: string;
  category: string | null;
  senderName: string;
  isRead: boolean;
  createdAt: string;
}

export const notificationsApi = {
  list: () => api.get('/notifications?limit=30').then(unwrap<NotificationItem[]>),
  unreadCount: () => api.get('/notifications/unread-count').then(unwrap<{ count: number }>),
  markRead: (id: string) => api.post(`/notifications/${id}/read`).then(unwrap),
  markAllRead: () => api.post('/notifications/read-all').then(unwrap),
};
