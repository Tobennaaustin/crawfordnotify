import {
  AnnouncementDTO,
  SenderSummary,
  DepartmentBadge,
  Audience,
  AudienceType,
  ReactionType,
  ReactionCounts,
} from '@crawfordnotify/shared';
import { AnnouncementDoc, UserDoc, DepartmentDoc } from '../../models';

const totalOf = (counts: ReactionCounts): number =>
  Object.values(counts).reduce((sum, n) => sum + n, 0);

export const buildSenderSummary = (
  user: Pick<UserDoc, 'fullName' | 'role' | 'isVerified' | 'profileImage'> & { id: string },
  departments: DepartmentDoc[],
): SenderSummary => ({
  id: user.id,
  fullName: user.fullName,
  profileImage: user.profileImage,
  role: user.role,
  isVerified: user.isVerified,
  departments: departments.map(
    (d): DepartmentBadge => ({ id: String(d._id), name: d.name, code: d.code }),
  ),
});

const mapAudience = (raw: AnnouncementDoc['audience']): Audience => {
  switch (raw.type) {
    case AudienceType.DEPARTMENTS:
      return { type: AudienceType.DEPARTMENTS, departmentIds: (raw.departmentIds ?? []).map(String) };
    case AudienceType.ROLES:
      return { type: AudienceType.ROLES, roles: raw.roles ?? [] };
    case AudienceType.ALL_STUDENTS:
      return { type: AudienceType.ALL_STUDENTS };
    default:
      return { type: AudienceType.ALL };
  }
};

export const toAnnouncementDTO = (
  doc: AnnouncementDoc,
  sender: SenderSummary,
  viewerReaction: ReactionType | null,
  isBookmarked: boolean,
): AnnouncementDTO => ({
  id: String(doc._id),
  sender,
  title: doc.title,
  body: doc.body,
  category: doc.category,
  priority: doc.priority,
  audience: mapAudience(doc.audience),
  attachments: doc.attachments,
  publishedAt: (doc.publishedAt ?? doc.get('createdAt')).toISOString(),
  viewCount: doc.viewCount,
  readCount: doc.readCount,
  reactionCounts: doc.reactionCounts,
  totalReactions: totalOf(doc.reactionCounts),
  viewerReaction,
  isBookmarked,
});
