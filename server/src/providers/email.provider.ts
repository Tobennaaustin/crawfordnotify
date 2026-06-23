import nodemailer, { Transporter } from "nodemailer";
import { DeliveryChannel } from "@crawfordnotify/shared";
import { env } from "../config/env";
import { logger } from "../config/logger";
import {
  NotificationChannel,
  DeliveryTarget,
  DeliveryPayload,
} from "./NotificationChannel";
import {
  renderAnnouncementEmail,
  renderAnnouncementText,
} from "./email.template";

/** Email channel via NodeMailer. Without SMTP config it logs to console. */
export class EmailProvider implements NotificationChannel {
  readonly channel = DeliveryChannel.EMAIL;
  private transporter: Transporter | null = null;

  constructor() {
    if (env.SMTP_HOST && env.SMTP_USER) {
      this.transporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT ?? 587,
        secure: (env.SMTP_PORT ?? 587) === 465,
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
      });
    }
  }

  supports(target: DeliveryTarget): boolean {
    return Boolean(target.email);
  }

  async send(target: DeliveryTarget, payload: DeliveryPayload): Promise<void> {
    const subject = `[CrawfordNotify] ${payload.title}`;
    const viewUrl = `${env.CLIENT_URL}/?a=${payload.announcementId}`;

    if (!this.transporter) {
      logger.info(`(email stub) -> ${target.email}: ${subject}`);
      return;
    }

    await this.transporter.sendMail({
      from: env.MAIL_FROM,
      to: target.email,
      subject,
      text: renderAnnouncementText(payload, viewUrl),
      html: renderAnnouncementEmail(payload, viewUrl),
    });
  }
}
