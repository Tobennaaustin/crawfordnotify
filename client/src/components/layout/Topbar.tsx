import { useLocation, useNavigate, Link } from 'react-router-dom';
import { BellRing, Bell } from 'lucide-react';
import { ThemeToggle } from '../ui/ThemeToggle';
import { useUnreadCount } from '../../features/notifications/useNotifications';
import { NAV_ITEMS } from './nav';

const titleFor = (pathname: string): string => {
  if (pathname === '/') return 'Home';
  const match = NAV_ITEMS.find((i) => i.to !== '/' && pathname.startsWith(i.to));
  return match?.label ?? 'CrawfordNotify';
};

/** Slim mobile app bar; on desktop it becomes a quiet page header strip. */
export const Topbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const unread = useUnreadCount();

  return (
    <header className="sticky top-0 z-30 glass border-b border-line safe-top">
      <div className="flex h-14 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Link to="/" className="md:hidden flex items-center gap-1.5 text-brand-500">
            <BellRing className="h-6 w-6" />
            <span className="font-display text-lg font-semibold text-ink">
              {titleFor(pathname)}
            </span>
          </Link>
          <h1 className="hidden md:block font-display text-lg font-semibold">
            {titleFor(pathname)}
          </h1>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => navigate('/notifications')}
            className="relative grid h-10 w-10 place-items-center rounded-xl text-muted hover:text-ink hover:bg-sunken transition md:hidden"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unread > 0 && (
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-priority-urgent ring-2 ring-card" />
            )}
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
