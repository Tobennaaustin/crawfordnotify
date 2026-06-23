import { z } from 'zod';
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AudienceType,
  ReactionType,
  Role,
} from '@crawfordnotify/shared';

const audienceSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal(AudienceType.ALL) }),
  z.object({ type: z.literal(AudienceType.ALL_STUDENTS) }),
  z.object({ type: z.literal(AudienceType.DEPARTMENTS), departmentIds: z.array(z.string()).min(1) }),
  z.object({ type: z.literal(AudienceType.ROLES), roles: z.array(z.nativeEnum(Role)).min(1) }),
]);

export const createAnnouncementSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(1).max(10000),
  category: z.nativeEnum(AnnouncementCategory),
  priority: z.nativeEnum(AnnouncementPriority),
  audience: audienceSchema,
  attachments: z.array(z.string().url()).optional(),
  publishAt: z.string().datetime().optional(),
});

export const updateAnnouncementSchema = z
  .object({
    title: z.string().min(3).max(200),
    body: z.string().min(1).max(10000),
    category: z.nativeEnum(AnnouncementCategory),
    priority: z.nativeEnum(AnnouncementPriority),
    audience: audienceSchema,
    attachments: z.array(z.string().url()),
  })
  .partial();

export const reactSchema = z.object({ type: z.nativeEnum(ReactionType) });

export const feedQuerySchema = z.object({
  senderId: z.string().optional(),
  departmentId: z.string().optional(),
  category: z.nativeEnum(AnnouncementCategory).optional(),
  q: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
});
