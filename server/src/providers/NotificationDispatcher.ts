import { DeliveryChannel } from '@crawfordnotify/shared';
import { logger } from '../config/logger';
import {
  NotificationChannel,
  DeliveryTarget,
  DeliveryPayload,
} from './NotificationChannel';
import { EmailProvider } from './email.provider';
import { PushProvider } from './push.provider';

/**
 * Fans a payload out across every registered channel. The publish flow
 * enqueues work here; channels run independently so one failing never
 * blocks the others or the HTTP response.
 */
export class NotificationDispatcher {
  private readonly channels: NotificationChannel[];

  constructor(channels: NotificationChannel[] = [new PushProvider(), new EmailProvider()]) {
    this.channels = channels;
  }

  async dispatch(
    targets: DeliveryTarget[],
    payload: DeliveryPayload,
  ): Promise<DeliveryChannel[]> {
    const used = new Set<DeliveryChannel>();
    await Promise.all(
      targets.flatMap((target) =>
        this.channels
          .filter((c) => c.supports(target))
          .map(async (c) => {
            try {
              await c.send(target, payload);
              used.add(c.channel);
            } catch (err) {
              logger.error(`Channel ${c.channel} failed for ${target.userId}`, err);
            }
          }),
      ),
    );
    return [...used];
  }
}

export const notificationDispatcher = new NotificationDispatcher();
