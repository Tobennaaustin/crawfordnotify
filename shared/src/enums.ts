/**
 * Domain enums and the role-based access control (RBAC) map.
 * String values are used everywhere so what is stored in MongoDB is
 * human-readable and what crosses the wire is self-describing.
 */

export enum Role {
  SUPER_ADMIN = 'super_admin',
  MANAGEMENT = 'management',
  DEPARTMENT = 'department',
  LECTURER = 'lecturer',
  COURSE_REP = 'course_rep',
  SRC = 'src',
  STUDENT = 'student',
}

export enum Permission {
  ANNOUNCEMENT_CREATE = 'announcement:create',
  ANNOUNCEMENT_EDIT = 'announcement:edit',
  ANNOUNCEMENT_DELETE = 'announcement:delete',
  ANNOUNCEMENT_SCHEDULE = 'announcement:schedule',
  ANNOUNCEMENT_MODERATE = 'announcement:moderate', // act on ANY sender's post
  ANNOUNCEMENT_VIEW = 'announcement:view',
  ANNOUNCEMENT_REACT = 'announcement:react',
  ANNOUNCEMENT_BOOKMARK = 'announcement:bookmark',
  USER_VERIFY = 'user:verify',
  USER_MANAGE = 'user:manage',
  DEPARTMENT_MANAGE = 'department:manage',
  ANALYTICS_VIEW = 'analytics:view',
}

/** What every student can do: read, react, bookmark. Nothing else. */
const STUDENT_PERMISSIONS: readonly Permission[] = [
  Permission.ANNOUNCEMENT_VIEW,
  Permission.ANNOUNCEMENT_REACT,
  Permission.ANNOUNCEMENT_BOOKMARK,
];

/** Everything a verified sender can do to their OWN announcements. */
const SENDER_PERMISSIONS: readonly Permission[] = [
  ...STUDENT_PERMISSIONS,
  Permission.ANNOUNCEMENT_CREATE,
  Permission.ANNOUNCEMENT_EDIT,
  Permission.ANNOUNCEMENT_DELETE,
  Permission.ANNOUNCEMENT_SCHEDULE,
  Permission.ANALYTICS_VIEW,
];

/**
 * The single source of truth for authorization. Routes are guarded by
 * permission, never by a hardcoded role string, so adding a role or
 * changing what a role can do is a data change here — not a code change.
 * Ownership ("can edit THIS post") is enforced in the service layer.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  [Role.STUDENT]: STUDENT_PERMISSIONS,
  [Role.COURSE_REP]: SENDER_PERMISSIONS,
  [Role.SRC]: SENDER_PERMISSIONS,
  [Role.LECTURER]: SENDER_PERMISSIONS,
  [Role.DEPARTMENT]: SENDER_PERMISSIONS,
  [Role.MANAGEMENT]: [
    ...SENDER_PERMISSIONS,
    Permission.ANNOUNCEMENT_MODERATE,
    Permission.USER_VERIFY,
    Permission.USER_MANAGE,
    Permission.DEPARTMENT_MANAGE,
  ],
  [Role.SUPER_ADMIN]: Object.values(Permission),
};

export const SENDER_ROLES: readonly Role[] = [
  Role.SUPER_ADMIN,
  Role.MANAGEMENT,
  Role.DEPARTMENT,
  Role.LECTURER,
  Role.COURSE_REP,
  Role.SRC,
];

export const isSenderRole = (role: Role): boolean => role !== Role.STUDENT;

export const hasPermission = (role: Role, permission: Permission): boolean =>
  ROLE_PERMISSIONS[role].includes(permission);

export enum AnnouncementCategory {
  ACADEMIC = 'academic',
  EXAMINATION = 'examination',
  EVENTS = 'events',
  EMERGENCY = 'emergency',
  FINANCE = 'finance',
  HOSTEL = 'hostel',
  SPORTS = 'sports',
}

export enum AnnouncementPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

export enum AnnouncementStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
}

export enum ReactionType {
  LIKE = 'like',
  LOVE = 'love',
  CELEBRATE = 'celebrate',
  IMPORTANT = 'important',
  SEEN = 'seen',
}

/** UI metadata for the LinkedIn-style reaction bar. */
export const REACTION_META: Record<ReactionType, { emoji: string; label: string }> = {
  [ReactionType.LIKE]: { emoji: '👍', label: 'Like' },
  [ReactionType.LOVE]: { emoji: '❤️', label: 'Love' },
  [ReactionType.CELEBRATE]: { emoji: '🎉', label: 'Celebrate' },
  [ReactionType.IMPORTANT]: { emoji: '🔥', label: 'Important' },
  [ReactionType.SEEN]: { emoji: '👀', label: 'Seen' },
};

/** The three fan-out channels behind the NotificationChannel strategy. */
export enum DeliveryChannel {
  IN_APP = 'in_app',
  PUSH = 'push',
  EMAIL = 'email',
}

/** Discriminator for who an announcement targets. */
export enum AudienceType {
  ALL = 'all',
  ALL_STUDENTS = 'all_students',
  DEPARTMENTS = 'departments',
  ROLES = 'roles',
}
