import { Schema } from 'mongoose';

/** Maps _id -> id, strips __v and any sensitive fields on serialization. */
export const toJSONPlugin = (schema: Schema, sensitive: string[] = []): void => {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = String(ret._id);
      delete ret._id;
      for (const field of sensitive) delete ret[field];
      return ret;
    },
  });
};
