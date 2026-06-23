import { useQuery } from '@tanstack/react-query';
import { Bookmark } from 'lucide-react';
import { AnnouncementList } from '../../components/common/AnnouncementList';
import { feedApi } from './feed.api';

export const BookmarksPage = () => {
  const query = useQuery({ queryKey: ['bookmarks'], queryFn: feedApi.bookmarks });

  return (
    <AnnouncementList
      items={query.data?.items ?? []}
      isLoading={query.isLoading}
      emptyIcon={Bookmark}
      emptyTitle="No saved announcements"
      emptyMessage="Tap the bookmark icon on any announcement to keep it here for later."
    />
  );
};
