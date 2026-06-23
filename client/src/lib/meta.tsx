import {
  GraduationCap,
  FileText,
  CalendarDays,
  Siren,
  Wallet,
  BedDouble,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import {
  AnnouncementCategory,
  AnnouncementPriority,
  Role,
} from '@crawfordnotify/shared';

interface CategoryMeta {
  label: string;
  icon: LucideIcon;
  className: string;
}

export const CATEGORY_META: Record<AnnouncementCategory, CategoryMeta> = {
  [AnnouncementCategory.ACADEMIC]: { label: 'Academic', icon: GraduationCap, className: 'text-brand-500 bg-brand-50 dark:bg-brand-700/20' },
  [AnnouncementCategory.EXAMINATION]: { label: 'Examination', icon: FileText, className: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15' },
  [AnnouncementCategory.EVENTS]: { label: 'Events', icon: CalendarDays, className: 'text-violet-600 bg-violet-50 dark:bg-violet-500/15' },
  [AnnouncementCategory.EMERGENCY]: { label: 'Emergency', icon: Siren, className: 'text-red-600 bg-red-50 dark:bg-red-500/15' },
  [AnnouncementCategory.FINANCE]: { label: 'Finance', icon: Wallet, className: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15' },
  [AnnouncementCategory.HOSTEL]: { label: 'Hostel', icon: BedDouble, className: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15' },
  [AnnouncementCategory.SPORTS]: { label: 'Sports', icon: Trophy, className: 'text-sky-600 bg-sky-50 dark:bg-sky-500/15' },
};

interface PriorityMeta {
  label: string;
  rail: string;
  dot: string;
  text: string;
}

export const PRIORITY_META: Record<AnnouncementPriority, PriorityMeta> = {
  [AnnouncementPriority.LOW]: { label: 'Low', rail: 'bg-priority-low', dot: 'bg-priority-low', text: 'text-priority-low' },
  [AnnouncementPriority.MEDIUM]: { label: 'Medium', rail: 'bg-priority-medium', dot: 'bg-priority-medium', text: 'text-priority-medium' },
  [AnnouncementPriority.HIGH]: { label: 'High', rail: 'bg-priority-high', dot: 'bg-priority-high', text: 'text-priority-high' },
  [AnnouncementPriority.URGENT]: { label: 'Urgent', rail: 'bg-priority-urgent', dot: 'bg-priority-urgent', text: 'text-priority-urgent' },
};

export const ROLE_LABEL: Record<Role, string> = {
  [Role.SUPER_ADMIN]: 'Administrator',
  [Role.MANAGEMENT]: 'Management',
  [Role.DEPARTMENT]: 'Department',
  [Role.LECTURER]: 'Lecturer',
  [Role.COURSE_REP]: 'Course Rep',
  [Role.SRC]: 'SRC',
  [Role.STUDENT]: 'Student',
};
