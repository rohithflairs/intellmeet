import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const actionItemSchema = new Schema(
  {
    text: { type: String, required: true },
    assignee: { type: String, default: '' },
    done: { type: Boolean, default: false },
  },
  {
    _id: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = ret._id;
        delete ret._id;
        return ret;
      },
    },
  },
);

const summarySchema = new Schema(
  {
    meeting: { type: Schema.Types.ObjectId, ref: 'Meeting', required: true, unique: true, index: true },
    transcript: { type: String, default: '' },
    summary: { type: String, default: '' },
    keyPoints: { type: [String], default: [] },
    actionItems: { type: [actionItemSchema], default: [] },
    provider: { type: String, enum: ['openai', 'local'], default: 'local' },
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

export type SummaryDoc = HydratedDocument<InferSchemaType<typeof summarySchema>>;
export const Summary = model('Summary', summarySchema);
