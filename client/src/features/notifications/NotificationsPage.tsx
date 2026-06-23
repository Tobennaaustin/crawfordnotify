import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { cn } from '../../lib/cn';
import { timeAgo } from '../../lib/format';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { useNotifications } from './useNotifications';

export const NotificationsPage = () => {
  const navigate = useNavigate();
  const { list, markRead, markAllRead } = useNotifications();
  const items = list.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold">Alerts</h2>
        {items.some((n) => !n.isRead) && (
          <Button variant="ghost" size="sm" onClick={() => markAllRead.mutate()}>
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        )}
      </div>

      {list.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : !items.length ? (
        <EmptyState icon={Bell} title="You're all caught up" message="New announcements aimed at you will appear here." />
      ) : (
        <div className="space-y-2">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => {
                if (!n.isRead) markRead.mutate(n.id);
                if (n.announcementId) navigate('/');
              }}
              className={cn(
                'flex w-full items-start gap-3 rounded-xl p-3.5 text-left transition hairline',
                n.isRead ? 'bg-card' : 'bg-brand-50 dark:bg-brand-700/15',
              )}
            >
              <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.isRead ? 'bg-transparent' : 'bg-brand-500')} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{n.title}</p>
                <p className="truncate text-sm text-muted">From {n.senderName}</p>
              </div>
              <time className="shrink-0 font-mono text-xs text-muted">{timeAgo(n.createdAt)}</time>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
