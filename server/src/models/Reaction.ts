import { Schema, model, Document, Types } from 'mongoose';
import { ReactionType } from '@crawfordnotify/shared';
import { toJSONPlugin } from './plugins';

export interface ReactionDoc extends Document {
  announcementId: Types.ObjectId;
  userId: Types.ObjectId;
  type: ReactionType;
}

const schema = new Schema<ReactionDoc>(
  {
    announcementId: { type: Schema.Types.ObjectId, ref: 'Announcement', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: Object.values(ReactionType), required: true },
  },
  { timestamps: true },
);

// One reaction per user per announcement (switchable, not stackable).
schema.index({ announcementId: 1, userId: 1 }, { unique: true });
toJSONPlugin(schema);

export const ReactionModel = model<ReactionDoc>('Reaction', schema);
