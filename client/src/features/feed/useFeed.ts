import { useEffect } from 'react';
import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import type { InfiniteData } from '@tanstack/react-query';
import {
  AnnouncementDTO,
  ReactionType,
  SocketEvent,
  ReactionUpdatePayload,
  ViewUpdatePayload,
} from '@crawfordnotify/shared';
import { queryClient } from '../../lib/queryClient';
import { getSocket } from '../../lib/socket';
import { feedApi, FeedFilters, Page, ReactionResult } from './feed.api';

type FeedData = InfiniteData<Page>;

const mapItems =
  (fn: (a: AnnouncementDTO) => AnnouncementDTO) =>
  (data?: FeedData): FeedData | undefined =>
    data && {
      ...data,
      pages: data.pages.map((page) => ({ ...page, items: page.items.map(fn) })),
    };

/** Patch a single announcement everywhere it appears in any feed cache. */
const patchAnnouncement = (id: string, patch: (a: AnnouncementDTO) => AnnouncementDTO): void => {
  queryClient.setQueriesData<FeedData>(
    { queryKey: ['feed'] },
    mapItems((a) => (a.id === id ? patch(a) : a)),
  );
};

export const useFeed = (filters: FeedFilters = {}) => {
  const query = useInfiniteQuery({
    queryKey: ['feed', filters],
    queryFn: ({ pageParam }) => feedApi.list({ ...filters, page: pageParam, limit: 10 }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.meta.hasNextPage ? last.meta.page + 1 : undefined),
  });

  // Realtime: prepend new announcements and patch live counters.
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onNew = (dto: AnnouncementDTO) => {
      queryClient.setQueriesData<FeedData>({ queryKey: ['feed'] }, (data) => {
        if (!data) return data;
        const exists = data.pages[0]?.items.some((a) => a.id === dto.id);
        if (exists) return data;
        const [first, ...rest] = data.pages;
        return { ...data, pages: [{ ...first, items: [dto, ...first.items] }, ...rest] };
      });
    };
    const onReaction = (p: ReactionUpdatePayload) =>
      patchAnnouncement(p.announcementId, (a) => ({
        ...a,
        reactionCounts: p.reactionCounts,
        totalReactions: p.totalReactions,
      }));
    const onView = (p: ViewUpdatePayload) =>
      patchAnnouncement(p.announcementId, (a) => ({
        ...a,
        viewCount: p.viewCount,
        readCount: p.readCount,
      }));

    socket.on(SocketEvent.ANNOUNCEMENT_NEW, onNew);
    socket.on(SocketEvent.REACTION_UPDATE, onReaction);
    socket.on(SocketEvent.VIEW_UPDATE, onView);
    return () => {
      socket.off(SocketEvent.ANNOUNCEMENT_NEW, onNew);
      socket.off(SocketEvent.REACTION_UPDATE, onReaction);
      socket.off(SocketEvent.VIEW_UPDATE, onView);
    };
  }, []);

  const items = query.data?.pages.flatMap((p) => p.items) ?? [];
  return { ...query, items };
};

/** Optimistic reaction toggle; the socket broadcast reconciles counts. */
export const useReact = () =>
  useMutation({
    mutationFn: ({ id, type }: { id: string; type: ReactionType }) => feedApi.react(id, type),
    onMutate: ({ id, type }) => {
      patchAnnouncement(id, (a) => {
        const next = a.viewerReaction === type ? null : type;
        return { ...a, viewerReaction: next };
      });
    },
    onSuccess: (res: ReactionResult) => {
      patchAnnouncement(res.announcementId, (a) => ({
        ...a,
        reactionCounts: res.reactionCounts,
        totalReactions: res.totalReactions,
        viewerReaction: res.viewerReaction,
      }));
    },
  });

export const useBookmark = () =>
  useMutation({
    mutationFn: (id: string) => feedApi.bookmark(id),
    onMutate: (id) => {
      patchAnnouncement(id, (a) => ({ ...a, isBookmarked: !a.isBookmarked }));
    },
    onSuccess: (res) => {
      patchAnnouncement(res.announcementId, (a) => ({ ...a, isBookmarked: res.bookmarked }));
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
    },
  });
