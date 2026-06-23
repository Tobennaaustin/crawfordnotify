import { Schema, model, Document, Types } from 'mongoose';
import { DeliveryChannel } from '@crawfordnotify/shared';
import { toJSONPlugin } from './plugins';

export interface AnnouncementRecipientDoc extends Document {
  announcementId: Types.ObjectId;
  userId: Types.ObjectId;
  deliveredChannels: DeliveryChannel[];
  deliveredAt?: Date;
}

const schema = new Schema<AnnouncementRecipientDoc>(
  {
    announcementId: { type: Schema.Types.ObjectId, ref: 'Announcement', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    deliveredChannels: { type: [String], default: [] },
    deliveredAt: { type: Date },
  },
  { timestamps: true },
);

schema.index({ announcementId: 1, userId: 1 }, { unique: true });
toJSONPlugin(schema);

export const AnnouncementRecipientModel = model<AnnouncementRecipientDoc>(
  'AnnouncementRecipient',
  schema,
);
