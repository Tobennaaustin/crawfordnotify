import {
  DeliveryChannel,
  AnnouncementCategory,
  AnnouncementPriority,
} from "@crawfordnotify/shared";

export interface DeliveryTarget {
  userId: string;
  email: string;
  fcmTokens: string[];
}

export interface DeliveryPayload {
  title: string;
  body: string;
  announcementId: string;
  // Rich context for nicely formatted emails / notifications.
  senderName: string;
  senderRole: string;
  senderDepartments: string[];
  senderVerified: boolean;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
}

/**
 * Strategy interface. Every delivery channel implements this, so adding a
 * new channel (SMS, WhatsApp) never touches the dispatcher or the services.
 */
export interface NotificationChannel {
  readonly channel: DeliveryChannel;
  supports(target: DeliveryTarget): boolean;
  send(target: DeliveryTarget, payload: DeliveryPayload): Promise<void>;
}
