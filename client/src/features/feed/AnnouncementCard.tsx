import { useEffect, useRef, useState } from 'react';
import { Eye, Bookmark, Users } from 'lucide-react';
import {
  AnnouncementDTO,
  AudienceType,
} from '@crawfordnotify/shared';
import { cn } from '../../lib/cn';
import { timeAgo, formatCount } from '../../lib/format';
import { CATEGORY_META, PRIORITY_META, ROLE_LABEL } from '../../lib/meta';
import { Avatar } from '../../components/ui/Avatar';
import { VerifiedBadge } from '../../components/ui/VerifiedBadge';
import { ReactionBar } from './ReactionBar';
import { feedApi } from './feed.api';
import { useBookmark } from './useFeed';

const audienceLabel = (a: AnnouncementDTO): string => {
  switch (a.audience.type) {
    case AudienceType.ALL:
      return 'Everyone';
    case AudienceType.ALL_STUDENTS:
      return 'All students';
    case AudienceType.DEPARTMENTS:
      return `${a.audience.departmentIds.length} department(s)`;
    case AudienceType.ROLES:
      return a.audience.roles.join(', ');
    default:
      return 'Everyone';
  }
};

export const AnnouncementCard = ({ announcement }: { announcement: AnnouncementDTO }) => {
  const category = CATEGORY_META[announcement.category];
  const priority = PRIORITY_META[announcement.priority];
  const bookmark = useBookmark();
  const [expanded, setExpanded] = useState(false);
  const viewed = useRef(false);

  // Count one unique view the first time the card mounts.
  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    feedApi.view(announcement.id).catch(() => undefined);
  }, [announcement.id]);

  const long = announcement.body.length > 240;

  return (
    <article className="animate-slide-in relative overflow-hidden rounded-2xl bg-card hairline shadow-card">
      {/* Priority rail */}
      <span className={cn('absolute inset-y-0 left-0 w-1.5', priority.rail)} aria-hidden />

      <div className="p-4 pl-5 sm:p-5 sm:pl-6">
        {/* Header */}
        <div className="flex items-start gap-3">
          <Avatar name={announcement.sender.fullName} src={announcement.sender.profileImage} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-semibold text-ink">
                {announcement.sender.fullName}
              </span>
              {announcement.sender.isVerified && <VerifiedBadge className="h-4 w-4 shrink-0" />}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
              <span className="font-semibold">{ROLE_LABEL[announcement.sender.role]}</span>
              {announcement.sender.departments.map((d) => (
                <span key={d.id} className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[10px] font-bold">
                  {d.code}
                </span>
              ))}
              <span aria-hidden>·</span>
              <time className="font-mono">{timeAgo(announcement.publishedAt)}</time>
            </div>
          </div>
          <span className={cn('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold', category.className)}>
            <category.icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{category.label}</span>
          </span>
        </div>

        {/* Body */}
        <div className="mt-3">
          <h3 className="font-semibold leading-snug text-ink">{announcement.title}</h3>
          <p className={cn('mt-1 whitespace-pre-line text-[15px] leading-relaxed text-muted', !expanded && long && 'line-clamp-4')}>
            {announcement.body}
          </p>
          {long && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 text-sm font-semibold text-brand-500 hover:underline"
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>

        {/* Meta row */}
        <div className="mt-3 flex items-center gap-3 text-xs text-muted">
          <span className={cn('inline-flex items-center gap-1 font-semibold', priority.text)}>
            <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
            {priority.label} priority
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {audienceLabel(announcement)}
          </span>
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          <ReactionBar announcement={announcement} />
          <div className="flex items-center gap-3 text-muted">
            <span className="inline-flex items-center gap-1 text-xs font-semibold">
              <Eye className="h-4 w-4" />
              {formatCount(announcement.viewCount)}
            </span>
            <button
              onClick={() => bookmark.mutate(announcement.id)}
              aria-pressed={announcement.isBookmarked}
              aria-label="Save"
              className={cn(
                'grid h-8 w-8 place-items-center rounded-lg transition hover:bg-sunken',
                announcement.isBookmarked ? 'text-brand-500' : 'text-muted',
              )}
            >
              <Bookmark className={cn('h-[18px] w-[18px]', announcement.isBookmarked && 'fill-current')} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
