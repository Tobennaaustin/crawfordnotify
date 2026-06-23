import { Schema, model, Document } from 'mongoose';
import { toJSONPlugin } from './plugins';

export interface DepartmentDoc extends Document {
  name: string;
  code: string;
  description?: string;
}

const schema = new Schema<DepartmentDoc>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true, unique: true },
    description: { type: String, trim: true },
  },
  { timestamps: true },
);

toJSONPlugin(schema);

export const DepartmentModel = model<DepartmentDoc>('Department', schema);
