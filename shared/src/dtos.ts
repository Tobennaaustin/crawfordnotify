/**
 * Data transfer objects: the shapes that cross the REST boundary. These
 * are deliberately distinct from the entities — e.g. a User never leaves
 * the server with a password, and a feed item is enriched per viewer.
 */

import {
  Role,
  AnnouncementCategory,
  AnnouncementPriority,
  ReactionType,
} from "./enums";
import { Audience, ReactionCounts } from "./entities";

export interface DepartmentBadge {
  id: string;
  name: string;
  code: string;
}

/** The verified-sender card header: avatar, name, role + department badges. */
export interface SenderSummary {
  id: string;
  fullName: string;
  profileImage?: string;
  role: Role;
  isVerified: boolean;
  departments: DepartmentBadge[];
}

/** The authenticated user as the client knows them (req.user equivalent). */
export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isVerified: boolean;
  departmentIds: string[];
}

/** Claims embedded in the signed JWT access token. */
export interface AccessTokenPayload {
  sub: string; // user id
  role: Role;
  verified: boolean;
}

/**
 * One feed item, enriched for the requesting viewer: the sender is
 * populated, counters are precomputed, and the viewer's own reaction /
 * bookmark state is attached so the card renders without extra calls.
 */
export interface AnnouncementDTO {
  id: string;
  sender: SenderSummary;
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  audience: Audience;
  attachments: string[];
  publishedAt: string;
  viewCount: number;
  readCount: number;
  reactionCounts: ReactionCounts;
  totalReactions: number;
  viewerReaction: ReactionType | null;
  isBookmarked: boolean;
}

// ----- Auth -----

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  departmentId: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

// ----- Announcements -----

export interface CreateAnnouncementRequest {
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  audience: Audience;
  attachments?: string[];
  publishAt?: string; // omit to publish now; future ISO to schedule
}

export type UpdateAnnouncementRequest = Partial<
  Pick<
    CreateAnnouncementRequest,
    "title" | "body" | "category" | "priority" | "audience" | "attachments"
  >
>;

export interface ReactRequest {
  type: ReactionType;
}

/** Query params for the feed, search, and archive endpoints. */
export interface AnnouncementFilters {
  senderId?: string;
  departmentId?: string;
  category?: AnnouncementCategory;
  q?: string; // full-text query over title + body
  from?: string; // ISO date lower bound
  to?: string; // ISO date upper bound
  page?: number;
  limit?: number;
}
