import { NavLink } from "react-router-dom";
import { Role } from "@crawfordnotify/shared";
import { BellRing } from "lucide-react";
import { cn } from "../../lib/cn";
import { useAuth } from "../../features/auth/useAuth";
import { useUnreadCount } from "../../features/notifications/useNotifications";
import { NAV_ITEMS } from "./nav";
import { Avatar } from "../ui/Avatar";
import { ROLE_LABEL } from "../../lib/meta";

export const Sidebar = () => {
  const { user, isSender } = useAuth();
  const isAdmin = user?.role === Role.SUPER_ADMIN;
  const unread = useUnreadCount();

  return (
    <aside className="hidden md:flex sticky top-0 h-screen w-[248px] shrink-0 flex-col border-r border-line px-4 py-6">
      <div className="flex items-center gap-2 px-2 text-brand-500">
        <BellRing className="h-7 w-7" />
        <span className="font-display text-xl font-semibold text-ink">
          CrawfordNotify
        </span>
      </div>

      <nav className="mt-8 flex flex-col gap-1">
        {NAV_ITEMS.filter(
          (item) =>
            (!item.senderOnly || isSender) && (!item.adminOnly || isAdmin),
        ).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition",
                isActive
                  ? "bg-brand-50 text-brand-600 dark:bg-brand-700/20"
                  : "text-muted hover:text-ink hover:bg-sunken",
              )
            }>
            <span className="relative">
              <item.icon
                className="h-5 w-5"
                strokeWidth={2.1}
              />
              {item.showBadge && unread > 0 && (
                <span className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-priority-urgent ring-2 ring-card" />
              )}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-xl p-2 hairline">
        <Avatar
          name={user?.fullName ?? "?"}
          size="sm"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {user?.fullName}
          </p>
          <p className="truncate text-xs text-muted">
            {user ? ROLE_LABEL[user.role] : ""}
          </p>
        </div>
      </div>
    </aside>
  );
};
