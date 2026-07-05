import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

// One collaborative shared-notes document per meeting.
const noteSchema = new Schema(
  {
    meeting: { type: Schema.Types.ObjectId, ref: 'Meeting', required: true, unique: true, index: true },
    content: { type: String, default: '' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

export type NoteDoc = HydratedDocument<InferSchemaType<typeof noteSchema>>;
export const Note = model('Note', noteSchema);
