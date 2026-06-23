import { Schema, model, Document, Types } from 'mongoose';
import { toJSONPlugin } from './plugins';

export interface BookmarkDoc extends Document {
  announcementId: Types.ObjectId;
  userId: Types.ObjectId;
}

const schema = new Schema<BookmarkDoc>(
  {
    announcementId: { type: Schema.Types.ObjectId, ref: 'Announcement', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true },
);

schema.index({ announcementId: 1, userId: 1 }, { unique: true });
toJSONPlugin(schema);

export const BookmarkModel = model<BookmarkDoc>('Bookmark', schema);
