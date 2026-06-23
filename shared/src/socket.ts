/**
 * Strongly-typed realtime contract. Socket.io is generic over these
 * interfaces on both client and server, so an emit with the wrong payload
 * shape is a compile error rather than a runtime surprise.
 */

import { Role, ReactionType } from './enums';
import { ReactionCounts, Notification } from './entities';
import { AnnouncementDTO } from './dtos';

export enum SocketEvent {
  ANNOUNCEMENT_NEW = 'announcement:new',
  ANNOUNCEMENT_UPDATED = 'announcement:updated',
  REACTION_UPDATE = 'reaction:update',
  VIEW_UPDATE = 'view:update',
  NOTIFICATION_NEW = 'notification:new',
}

export interface ReactionUpdatePayload {
  announcementId: string;
  reactionCounts: ReactionCounts;
  totalReactions: number;
}

export interface ViewUpdatePayload {
  announcementId: string;
  viewCount: number;
  readCount: number;
}

/** Events the server pushes to connected clients. */
export interface ServerToClientEvents {
  [SocketEvent.ANNOUNCEMENT_NEW]: (payload: AnnouncementDTO) => void;
  [SocketEvent.ANNOUNCEMENT_UPDATED]: (payload: AnnouncementDTO) => void;
  [SocketEvent.REACTION_UPDATE]: (payload: ReactionUpdatePayload) => void;
  [SocketEvent.VIEW_UPDATE]: (payload: ViewUpdatePayload) => void;
  [SocketEvent.NOTIFICATION_NEW]: (payload: Notification) => void;
}

/** Events a client may emit. Students can mark-as-viewed; that is all. */
export interface ClientToServerEvents {
  'announcement:viewed': (announcementId: string) => void;
}

/** Per-socket context attached during the authenticated handshake. */
export interface SocketData {
  userId: string;
  role: Role;
  departmentIds: string[];
}

/** Reaction value carried on REACTION_UPDATE consumers may switch on. */
export type { ReactionType };
