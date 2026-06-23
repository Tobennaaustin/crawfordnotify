import { readFileSync } from "fs";
import { join } from "path";
import { DeliveryChannel } from "@crawfordnotify/shared";
import { logger } from "../config/logger";
import {
  NotificationChannel,
  DeliveryTarget,
  DeliveryPayload,
} from "./NotificationChannel";

let messaging: import("firebase-admin/messaging").Messaging | null = null;
let initialized = false;

const getMessaging = async () => {
  if (initialized) return messaging;
  initialized = true;
  try {
    const { initializeApp, cert, getApps } = await import("firebase-admin/app");
    const { getMessaging: gm } = await import("firebase-admin/messaging");

    const keyPath = join(process.cwd(), "serviceAccountKey.json");
    const serviceAccount = JSON.parse(readFileSync(keyPath, "utf-8"));

    const app = getApps().length
      ? getApps()[0]
      : initializeApp({ credential: cert(serviceAccount) });
    messaging = gm(app);
    return messaging;
  } catch (err) {
    logger.warn(
      "Firebase not configured; push notifications will log to console.",
    );
    return null;
  }
};

export class PushProvider implements NotificationChannel {
  readonly channel = DeliveryChannel.PUSH;

  supports(target: DeliveryTarget): boolean {
    return target.fcmTokens.length > 0;
  }

  async send(target: DeliveryTarget, payload: DeliveryPayload): Promise<void> {
    const m = await getMessaging();
    if (!m) {
      logger.info(
        `(push stub) -> ${target.fcmTokens.length} device(s): ${payload.title}`,
      );
      return;
    }
    await m.sendEachForMulticast({
      tokens: target.fcmTokens,
      notification: { title: payload.title, body: payload.body },
      data: { announcementId: payload.announcementId },
    });
    logger.info(
      `(push) sent to ${target.fcmTokens.length} device(s): ${payload.title}`,
    );
  }
}
