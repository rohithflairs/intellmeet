import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const taskSchema = new Schema(
  {
    team: { type: Schema.Types.ObjectId, ref: 'Team', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 1000 },
    status: { type: String, enum: ['todo', 'in_progress', 'done'], default: 'todo', index: true },
    assignee: { type: Schema.Types.ObjectId, ref: 'User' },
    order: { type: Number, default: 0 },
    sourceMeeting: { type: Schema.Types.ObjectId, ref: 'Meeting' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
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

export type TaskDoc = HydratedDocument<InferSchemaType<typeof taskSchema>>;
export const Task = model('Task', taskSchema);
