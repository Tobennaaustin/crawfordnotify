import { useState } from 'react';
import { Inbox } from 'lucide-react';
import { AnnouncementCategory } from '@crawfordnotify/shared';
import { cn } from '../../lib/cn';
import { CATEGORY_META } from '../../lib/meta';
import { AnnouncementList } from '../../components/common/AnnouncementList';
import { useFeed } from './useFeed';

const CATEGORIES = Object.values(AnnouncementCategory);

export const FeedPage = () => {
  const [category, setCategory] = useState<AnnouncementCategory | undefined>();
  const feed = useFeed(category ? { category } : {});

  return (
    <div className="space-y-4">
      {/* Category filter chips */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Chip active={!category} onClick={() => setCategory(undefined)} label="All" />
        {CATEGORIES.map((c) => (
          <Chip
            key={c}
            active={category === c}
            onClick={() => setCategory(c)}
            label={CATEGORY_META[c].label}
          />
        ))}
      </div>

      <AnnouncementList
        items={feed.items}
        isLoading={feed.isLoading}
        hasNextPage={feed.hasNextPage}
        isFetchingNextPage={feed.isFetchingNextPage}
        fetchNextPage={feed.fetchNextPage}
        emptyIcon={Inbox}
        emptyTitle="Nothing here yet"
        emptyMessage="When your department or lecturers post, their announcements show up right here in real time."
      />
    </div>
  );
};

const Chip = ({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) => (
  <button
    onClick={onClick}
    className={cn(
      'shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition',
      active ? 'bg-brand-500 text-white' : 'bg-card text-muted hairline hover:text-ink',
    )}
  >
    {label}
  </button>
);
