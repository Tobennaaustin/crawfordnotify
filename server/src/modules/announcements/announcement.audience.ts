import { Audience, AudienceType, Role } from '@crawfordnotify/shared';
import { UserModel } from '../../models';

export interface RecipientTarget {
  userId: string;
  email: string;
  fcmTokens: string[];
}

/**
 * Expands an audience descriptor into the concrete set of recipients.
 * This is the single place targeting logic lives, used by both the publish
 * flow and the scheduler.
 */
export const resolveRecipients = async (
  audience: Audience,
  excludeUserId?: string,
): Promise<RecipientTarget[]> => {
  const projection = 'email fcmTokens';
  type LeanUser = { _id: unknown; email: string; fcmTokens?: string[] };
  let users: LeanUser[] = [];
  switch (audience.type) {
    case AudienceType.ALL:
      users = (await UserModel.find().select(projection).lean()) as unknown as LeanUser[];
      break;
    case AudienceType.ALL_STUDENTS:
      users = (await UserModel.find({ role: Role.STUDENT }).select(projection).lean()) as unknown as LeanUser[];
      break;
    case AudienceType.DEPARTMENTS:
      users = (await UserModel.find({ departmentIds: { $in: audience.departmentIds } })
        .select(projection)
        .lean()) as unknown as LeanUser[];
      break;
    case AudienceType.ROLES:
      users = (await UserModel.find({ role: { $in: audience.roles } }).select(projection).lean()) as unknown as LeanUser[];
      break;
    default:
      users = [];
  }
  return users
    .filter((u) => String(u._id) !== excludeUserId)
    .map((u) => ({ userId: String(u._id), email: u.email, fcmTokens: u.fcmTokens ?? [] }));
};
