import { describe, it, expect } from 'vitest';
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
  AudienceType,
  ReactionType,
  Role,
  SenderSummary,
} from '@crawfordnotify/shared';
import { toAnnouncementDTO } from '../modules/announcements/announcement.mapper';
import { zeroReactions } from '../models/Announcement';

const sender: SenderSummary = {
  id: 'sender-1',
  fullName: 'Dr. Test',
  role: Role.LECTURER,
  isVerified: true,
  departments: [{ id: 'd1', name: 'Computer Science', code: 'CSC' }],
};

const makeDoc = () => {
  const counts = zeroReactions();
  counts[ReactionType.LIKE] = 3;
  counts[ReactionType.LOVE] = 2;
  return {
    _id: 'ann-1',
    title: 'Test title',
    body: 'Test body',
    category: AnnouncementCategory.ACADEMIC,
    priority: AnnouncementPriority.HIGH,
    status: AnnouncementStatus.PUBLISHED,
    audience: { type: AudienceType.DEPARTMENTS, departmentIds: ['d1'] },
    attachments: [],
    publishedAt: new Date('2026-01-01T00:00:00.000Z'),
    viewCount: 10,
    readCount: 8,
    reactionCounts: counts,
    get: (k: string) => (k === 'createdAt' ? new Date('2026-01-01T00:00:00.000Z') : undefined),
  } as never;
};

describe('toAnnouncementDTO', () => {
  it('sums reaction counts into totalReactions', () => {
    const dto = toAnnouncementDTO(makeDoc(), sender, ReactionType.LIKE, true);
    expect(dto.totalReactions).toBe(5);
  });

  it('carries the viewer reaction and bookmark state', () => {
    const dto = toAnnouncementDTO(makeDoc(), sender, ReactionType.LIKE, true);
    expect(dto.viewerReaction).toBe(ReactionType.LIKE);
    expect(dto.isBookmarked).toBe(true);
  });

  it('maps a department audience to string ids', () => {
    const dto = toAnnouncementDTO(makeDoc(), sender, null, false);
    expect(dto.audience).toEqual({ type: AudienceType.DEPARTMENTS, departmentIds: ['d1'] });
    expect(dto.viewerReaction).toBeNull();
  });

  it('serializes publishedAt to an ISO string', () => {
    const dto = toAnnouncementDTO(makeDoc(), sender, null, false);
    expect(dto.publishedAt).toBe('2026-01-01T00:00:00.000Z');
  });
});
