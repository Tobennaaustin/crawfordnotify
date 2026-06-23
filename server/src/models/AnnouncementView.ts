import { Schema, model, Document, Types } from 'mongoose';
import { toJSONPlugin } from './plugins';

export interface AnnouncementViewDoc extends Document {
  announcementId: Types.ObjectId;
  userId: Types.ObjectId;
  viewedAt: Date;
}

const schema = new Schema<AnnouncementViewDoc>(
  {
    announcementId: { type: Schema.Types.ObjectId, ref: 'Announcement', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Unique view per user enables an accurate unique-view count.
schema.index({ announcementId: 1, userId: 1 }, { unique: true });
toJSONPlugin(schema);

export const AnnouncementViewModel = model<AnnouncementViewDoc>('AnnouncementView', schema);
