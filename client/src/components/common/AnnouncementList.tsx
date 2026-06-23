import { AnnouncementDTO } from '@crawfordnotify/shared';
import { type LucideIcon } from 'lucide-react';
import { AnnouncementCard } from '../../features/feed/AnnouncementCard';
import { CardSkeleton } from './CardSkeleton';
import { EmptyState } from './EmptyState';
import { Button } from '../ui/Button';

interface Props {
  items: AnnouncementDTO[];
  isLoading: boolean;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  fetchNextPage?: () => void;
  emptyIcon: LucideIcon;
  emptyTitle: string;
  emptyMessage: string;
}

export const AnnouncementList = ({
  items,
  isLoading,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  emptyIcon,
  emptyTitle,
  emptyMessage,
}: Props) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} message={emptyMessage} />;
  }

  return (
    <div className="space-y-3">
      {items.map((a) => (
        <AnnouncementCard key={a.id} announcement={a} />
      ))}
      {hasNextPage && fetchNextPage && (
        <div className="flex justify-center pt-2">
          <Button variant="secondary" onClick={fetchNextPage} loading={isFetchingNextPage}>
            Load more
          </Button>
        </div>
      )}
    </div>
  );
};
