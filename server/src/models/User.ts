import { Schema, model, Document, Types } from 'mongoose';
import { Role } from '@crawfordnotify/shared';
import { toJSONPlugin } from './plugins';

export interface UserDoc extends Document {
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  isVerified: boolean;
  profileImage?: string;
  departmentIds: Types.ObjectId[];
  fcmTokens: string[];
  lastSeenAt?: Date;
}

const schema = new Schema<UserDoc>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: Object.values(Role), default: Role.STUDENT, index: true },
    isVerified: { type: Boolean, default: false },
    profileImage: { type: String },
    departmentIds: [{ type: Schema.Types.ObjectId, ref: 'Department', index: true }],
    fcmTokens: { type: [String], default: [] },
    lastSeenAt: { type: Date },
  },
  { timestamps: true },
);

toJSONPlugin(schema, ['passwordHash', 'fcmTokens']);

export const UserModel = model<UserDoc>('User', schema);
