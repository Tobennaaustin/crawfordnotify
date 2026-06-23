import {
  SocketEvent,
  AnnouncementDTO,
  Notification,
  ReactionUpdatePayload,
  ViewUpdatePayload,
} from '@crawfordnotify/shared';
import { getIO } from './socket';
import { userRoom } from './rooms';

/** Thin, typed wrappers so services never touch raw socket strings. */
export const emitAnnouncementNew = (rooms: string[], dto: AnnouncementDTO): void => {
  getIO().to(rooms).emit(SocketEvent.ANNOUNCEMENT_NEW, dto);
};

export const emitReactionUpdate = (payload: ReactionUpdatePayload): void => {
  getIO().emit(SocketEvent.REACTION_UPDATE, payload);
};

export const emitViewUpdate = (payload: ViewUpdatePayload): void => {
  getIO().emit(SocketEvent.VIEW_UPDATE, payload);
};

export const emitNotification = (userId: string, notification: Notification): void => {
  getIO().to(userRoom(userId)).emit(SocketEvent.NOTIFICATION_NEW, notification);
};
