import { useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { SocketEvent } from '@crawfordnotify/shared';
import { queryClient } from '../../lib/queryClient';
import { getSocket } from '../../lib/socket';
import { notificationsApi } from './notifications.api';

const LIST_KEY = ['notifications'];
const COUNT_KEY = ['notifications', 'unread'];

export const useUnreadCount = () => {
  const query = useQuery({ queryKey: COUNT_KEY, queryFn: notificationsApi.unreadCount });

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    const onNew = () => {
      queryClient.invalidateQueries({ queryKey: COUNT_KEY });
      queryClient.invalidateQueries({ queryKey: LIST_KEY });
    };
    socket.on(SocketEvent.NOTIFICATION_NEW, onNew);
    return () => {
      socket.off(SocketEvent.NOTIFICATION_NEW, onNew);
    };
  }, []);

  return query.data?.count ?? 0;
};

export const useNotifications = () => {
  const list = useQuery({ queryKey: LIST_KEY, queryFn: notificationsApi.list });

  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LIST_KEY });
      queryClient.invalidateQueries({ queryKey: COUNT_KEY });
    },
  });

  const markAllRead = useMutation({
    mutationFn: notificationsApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LIST_KEY });
      queryClient.invalidateQueries({ queryKey: COUNT_KEY });
    },
  });

  return { list, markRead, markAllRead };
};
