import {
  Home,
  Search,
  PlusCircle,
  Bell,
  Bookmark,
  User,
  Shield,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  senderOnly?: boolean;
  adminOnly?: boolean;
  showBadge?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/compose", label: "Compose", icon: PlusCircle, senderOnly: true },
  { to: "/notifications", label: "Alerts", icon: Bell, showBadge: true },
  { to: "/bookmarks", label: "Saved", icon: Bookmark },
  { to: "/admin", label: "Admin", icon: Shield, adminOnly: true },
  { to: "/profile", label: "Profile", icon: User },
];
