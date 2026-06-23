import { AnnouncementDTO, ReactionType, REACTION_META } from '@crawfordnotify/shared';
import { cn } from '../../lib/cn';
import { formatCount } from '../../lib/format';
import { useReact } from './useFeed';

const ORDER: ReactionType[] = [
  ReactionType.LIKE,
  ReactionType.LOVE,
  ReactionType.CELEBRATE,
  ReactionType.IMPORTANT,
  ReactionType.SEEN,
];

export const ReactionBar = ({ announcement }: { announcement: AnnouncementDTO }) => {
  const react = useReact();

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {ORDER.map((type) => {
        const meta = REACTION_META[type];
        const count = announcement.reactionCounts[type] ?? 0;
        const active = announcement.viewerReaction === type;
        return (
          <button
            key={type}
            onClick={() => react.mutate({ id: announcement.id, type })}
            aria-pressed={active}
            aria-label={meta.label}
            className={cn(
              'group inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs font-semibold transition-all',
              active
                ? 'border-brand-400 bg-brand-50 text-brand-600 dark:bg-brand-700/25'
                : 'border-transparent bg-sunken text-muted hover:text-ink',
            )}
          >
            <span className={cn('text-sm leading-none transition-transform', active && 'animate-pop')}>
              {meta.emoji}
            </span>
            {count > 0 && <span className="tabular-nums">{formatCount(count)}</span>}
          </button>
        );
      })}
    </div>
  );
};
