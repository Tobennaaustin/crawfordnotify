import { NavLink } from "react-router-dom";
import { Role } from "@crawfordnotify/shared";
import { cn } from "../../lib/cn";
import { useAuth } from "../../features/auth/useAuth";
import { useUnreadCount } from "../../features/notifications/useNotifications";
import { NAV_ITEMS, NavItem } from "./nav";

// The administrator's preferred bottom-bar tabs, in order.
const ADMIN_TABS = ["/", "/search", "/compose", "/admin", "/profile"];

/** Mobile bottom tab bar with a native-app feel: safe-area aware, big taps. */
export const BottomNav = () => {
  const { user, isSender } = useAuth();
  const isAdmin = user?.role === Role.SUPER_ADMIN;
  const unread = useUnreadCount();

  const allowed = NAV_ITEMS.filter(
    (item) => (!item.senderOnly || isSender) && (!item.adminOnly || isAdmin),
  );
  const items: NavItem[] = isAdmin
    ? (ADMIN_TABS.map((to) => allowed.find((i) => i.to === to)).filter(
        Boolean,
      ) as NavItem[])
    : allowed.slice(0, 5);

  return (
    <nav className="md:hidden fixed inset-x-0 bottom-0 z-40 glass border-t border-line safe-bottom">
      <div className="flex items-stretch justify-around px-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "relative flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition",
                isActive ? "text-brand-500" : "text-muted",
              )
            }>
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute top-0 h-1 w-8 rounded-full bg-brand-500" />
                )}
                <span className="relative">
                  <item.icon
                    className="h-[22px] w-[22px]"
                    strokeWidth={2.1}
                  />
                  {item.showBadge && unread > 0 && (
                    <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-priority-urgent px-1 text-[9px] font-bold text-white ring-2 ring-card">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
