import { Schema, model, Document, Types } from 'mongoose';
import { toJSONPlugin } from './plugins';

/** Join collection backing the lecturer <-> many-departments relationship. */
export interface UserDepartmentDoc extends Document {
  userId: Types.ObjectId;
  departmentId: Types.ObjectId;
  title?: string;
}

const schema = new Schema<UserDepartmentDoc>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    title: { type: String, trim: true },
  },
  { timestamps: true },
);

schema.index({ userId: 1, departmentId: 1 }, { unique: true });
toJSONPlugin(schema);

export const UserDepartmentModel = model<UserDepartmentDoc>('UserDepartment', schema);
