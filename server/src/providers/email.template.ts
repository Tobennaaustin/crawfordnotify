import {
  AnnouncementCategory,
  AnnouncementPriority,
  Role,
} from "@crawfordnotify/shared";
import { DeliveryPayload } from "./NotificationChannel";

const BRAND = "#0B6B3A";
const GOLD = "#E0A500";

const ROLE_LABEL: Record<string, string> = {
  [Role.SUPER_ADMIN]: "Administrator",
  [Role.MANAGEMENT]: "Management",
  [Role.DEPARTMENT]: "Department",
  [Role.LECTURER]: "Lecturer",
  [Role.COURSE_REP]: "Course Rep",
  [Role.SRC]: "SRC",
  [Role.STUDENT]: "Student",
};

const roleLabel = (role: string): string => ROLE_LABEL[role] ?? role;

const CATEGORY_LABEL: Record<AnnouncementCategory, string> = {
  [AnnouncementCategory.ACADEMIC]: "Academic",
  [AnnouncementCategory.EXAMINATION]: "Examination",
  [AnnouncementCategory.EVENTS]: "Events",
  [AnnouncementCategory.EMERGENCY]: "Emergency",
  [AnnouncementCategory.FINANCE]: "Finance",
  [AnnouncementCategory.HOSTEL]: "Hostel",
  [AnnouncementCategory.SPORTS]: "Sports",
};

const PRIORITY_COLOR: Record<AnnouncementPriority, string> = {
  [AnnouncementPriority.LOW]: "#64748B",
  [AnnouncementPriority.MEDIUM]: "#2563EB",
  [AnnouncementPriority.HIGH]: "#D97706",
  [AnnouncementPriority.URGENT]: "#DC2626",
};

const PRIORITY_LABEL: Record<AnnouncementPriority, string> = {
  [AnnouncementPriority.LOW]: "Low priority",
  [AnnouncementPriority.MEDIUM]: "Medium priority",
  [AnnouncementPriority.HIGH]: "High priority",
  [AnnouncementPriority.URGENT]: "Urgent",
};

/** Escapes user-provided text so it is safe inside HTML. */
const esc = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const initials = (name: string): string =>
  name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

export const renderAnnouncementEmail = (
  payload: DeliveryPayload,
  viewUrl: string,
): string => {
  const priorityColor = PRIORITY_COLOR[payload.priority];
  const priorityLabel = PRIORITY_LABEL[payload.priority];
  const categoryLabel = CATEGORY_LABEL[payload.category];
  const depts = payload.senderDepartments.join(" · ");
  const bodyHtml = esc(payload.body).replace(/\n/g, "<br/>");
  const verified = payload.senderVerified
    ? `<span style="color:${GOLD};font-weight:700;">&#10003; Verified</span>`
    : "";

  return `<!doctype html>
<html>
<body style="margin:0;padding:0;background:#f6f7f4;font-family:Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7f4;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e8e1;">

        <!-- Header -->
        <tr><td style="background:${BRAND};padding:20px 28px;">
          <span style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:-0.3px;">&#128276; CrawfordNotify</span>
          <span style="color:rgba(255,255,255,0.7);font-size:12px;float:right;padding-top:6px;">Crawford University</span>
        </td></tr>

        <!-- Priority strip -->
        <tr><td style="background:${priorityColor};height:5px;line-height:5px;font-size:0;">&nbsp;</td></tr>

        <!-- Body -->
        <tr><td style="padding:28px;">

          <!-- Sender identity -->
          <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin-bottom:20px;">
            <tr>
              <td width="48" valign="top">
                <div style="width:44px;height:44px;border-radius:50%;background:${BRAND};color:#ffffff;font-weight:700;font-size:15px;text-align:center;line-height:44px;">${esc(initials(payload.senderName))}</div>
              </td>
              <td valign="middle" style="padding-left:12px;">
                <div style="font-size:15px;font-weight:700;color:#0f1a17;">${esc(payload.senderName)} ${verified}</div>
                <div style="font-size:12px;color:#5b6b63;margin-top:2px;">${esc(roleLabel(payload.senderRole))}${depts ? " &middot; " + esc(depts) : ""}</div>
              </td>
            </tr>
          </table>

          <!-- Tags -->
          <div style="margin-bottom:16px;">
            <span style="display:inline-block;background:#eef0ea;color:#0f1a17;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;margin-right:6px;">${esc(categoryLabel)}</span>
            <span style="display:inline-block;background:${priorityColor};color:#ffffff;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;">${esc(priorityLabel)}</span>
          </div>

          <!-- Title + message -->
          <h1 style="margin:0 0 10px;font-size:20px;line-height:1.3;color:#0f1a17;">${esc(payload.title)}</h1>
          <div style="font-size:15px;line-height:1.6;color:#374b42;">${bodyHtml}</div>

          <!-- CTA -->
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px;">
            <tr><td style="border-radius:12px;background:${BRAND};">
              <a href="${esc(viewUrl)}" style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">View announcement &rarr;</a>
            </td></tr>
          </table>

        </td></tr>

        <!-- Footer -->
        <tr><td style="padding:18px 28px;border-top:1px solid #e4e8e1;">
          <div style="font-size:12px;color:#93a69b;line-height:1.5;">
            You received this because you are a member of the targeted audience on CrawfordNotify.<br/>
            This is an automated message &mdash; please do not reply.
          </div>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
};

/** Plaintext fallback for email clients that block HTML. */
export const renderAnnouncementText = (
  payload: DeliveryPayload,
  viewUrl: string,
): string =>
  [
    `CrawfordNotify — ${PRIORITY_LABEL[payload.priority]}`,
    "",
    `${payload.title}`,
    "",
    `From: ${payload.senderName} (${roleLabel(payload.senderRole)}${payload.senderDepartments.length ? ", " + payload.senderDepartments.join(", ") : ""})`,
    `Category: ${CATEGORY_LABEL[payload.category]}`,
    "",
    payload.body,
    "",
    `View it here: ${viewUrl}`,
  ].join("\n");
