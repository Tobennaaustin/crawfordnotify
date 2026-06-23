import { Schema, model, Document, Types } from 'mongoose';
import {
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
  AudienceType,
  ReactionType,
  Audience,
  ReactionCounts,
} from '@crawfordnotify/shared';
import { toJSONPlugin } from './plugins';

export interface AnnouncementDoc extends Document {
  senderId: Types.ObjectId;
  title: string;
  body: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  status: AnnouncementStatus;
  audience: Audience;
  attachments: string[];
  publishAt?: Date;
  publishedAt?: Date;
  archivedAt?: Date;
  viewCount: number;
  readCount: number;
  reactionCounts: ReactionCounts;
}

const zeroReactions = (): ReactionCounts => ({
  [ReactionType.LIKE]: 0,
  [ReactionType.LOVE]: 0,
  [ReactionType.CELEBRATE]: 0,
  [ReactionType.IMPORTANT]: 0,
  [ReactionType.SEEN]: 0,
});

const audienceSchema = new Schema<Audience>(
  {
    type: { type: String, enum: Object.values(AudienceType), required: true },
    departmentIds: [{ type: Schema.Types.ObjectId, ref: 'Department' }],
    roles: [{ type: String }],
  },
  { _id: false },
);

const schema = new Schema<AnnouncementDoc>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    category: { type: String, enum: Object.values(AnnouncementCategory), required: true, index: true },
    priority: { type: String, enum: Object.values(AnnouncementPriority), default: AnnouncementPriority.MEDIUM },
    status: {
      type: String,
      enum: Object.values(AnnouncementStatus),
      default: AnnouncementStatus.PUBLISHED,
      index: true,
    },
    audience: { type: audienceSchema, required: true },
    attachments: { type: [String], default: [] },
    publishAt: { type: Date },
    publishedAt: { type: Date },
    archivedAt: { type: Date },
    viewCount: { type: Number, default: 0 },
    readCount: { type: Number, default: 0 },
    reactionCounts: {
      type: Object,
      default: zeroReactions,
    },
  },
  { timestamps: true },
);

// Full-text search across title and body for the search feature.
schema.index({ title: 'text', body: 'text' });
// Feed ordering.
schema.index({ status: 1, publishedAt: -1 });

toJSONPlugin(schema);

export { zeroReactions };
export const AnnouncementModel = model<AnnouncementDoc>('Announcement', schema);
