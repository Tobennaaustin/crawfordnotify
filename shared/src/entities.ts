/**
 * Application-level entity shapes — the serialized form of every MongoDB
 * collection (ids as strings, dates as ISO strings). The server's Mongoose
 * models hold the ObjectId/Date version and map to these on the way out,
 * keeping the database layer decoupled from the wire contract.
 */

import {
  Role,
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
  ReactionType,
  DeliveryChannel,
  AudienceType,
} from './enums';

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

/** Who an announcement is delivered to, as a discriminated union. */
export type Audience =
  | { type: AudienceType.ALL }
  | { type: AudienceType.ALL_STUDENTS }
  | { type: AudienceType.DEPARTMENTS; departmentIds: string[] }
  | { type: AudienceType.ROLES; roles: Role[] };

export interface Department extends BaseEntity {
  name: string;
  code: string; // e.g. "CSC"
  description?: string;
}

export interface User extends BaseEntity {
  fullName: string;
  email: string;
  role: Role;
  isVerified: boolean;
  profileImage?: string;
  departmentIds: string[]; // resolved from the user_departments join
  fcmTokens: string[];
  lastSeenAt?: string;
}

/** Join collection enabling the lecturer ↔ many-departments relationship. */
export interface UserDepartment extends BaseEntity {
  userId: string;
  departmentId: string;
  title?: string; // e.g. "Head of Department"
}

export type ReactionCounts = Record<ReactionType, number>;

export interface Announcement extends BaseEntity {
  senderId: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  status: AnnouncementStatus;
  audience: Audience;
  attachments: string[];
  publishAt?: string; // set when scheduled for the future
  publishedAt?: string;
  archivedAt?: string;
  // Denormalized counters for a cheap feed read path.
  viewCount: number;
  readCount: number;
  reactionCounts: ReactionCounts;
}

export interface AnnouncementRecipient extends BaseEntity {
  announcementId: string;
  userId: string;
  deliveredChannels: DeliveryChannel[];
  deliveredAt?: string;
}

export interface Reaction extends BaseEntity {
  announcementId: string;
  userId: string;
  type: ReactionType;
}

export interface Bookmark extends BaseEntity {
  announcementId: string;
  userId: string;
}

export interface Notification extends BaseEntity {
  userId: string;
  announcementId: string;
  isRead: boolean;
  readAt?: string;
}

export interface AnnouncementView extends BaseEntity {
  announcementId: string;
  userId: string;
  viewedAt: string;
}
