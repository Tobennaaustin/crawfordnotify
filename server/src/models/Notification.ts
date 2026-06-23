import { Schema, model, Document, Types } from 'mongoose';
import { toJSONPlugin } from './plugins';

export interface NotificationDoc extends Document {
  userId: Types.ObjectId;
  announcementId: Types.ObjectId;
  isRead: boolean;
  readAt?: Date;
}

const schema = new Schema<NotificationDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    announcementId: { type: Schema.Types.ObjectId, ref: 'Announcement', required: true },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  { timestamps: true },
);

schema.index({ userId: 1, isRead: 1, createdAt: -1 });
toJSONPlugin(schema);

export const NotificationModel = model<NotificationDoc>('Notification', schema);
