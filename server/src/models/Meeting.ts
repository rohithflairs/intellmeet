import {
  Schema,
  model,
  Types,
  type InferSchemaType,
  type HydratedDocument,
  type Model,
} from 'mongoose';

const participantSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    role: { type: String, enum: ['host', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now },
    leftAt: { type: Date },
  },
  { _id: false },
);

const meetingSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: '', maxlength: 1000 },
    code: { type: String, required: true, unique: true, index: true },
    host: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['scheduled', 'live', 'ended'], default: 'scheduled', index: true },
    participants: { type: [participantSchema], default: [] },
    startedAt: { type: Date },
    endedAt: { type: Date },
    durationSec: { type: Number, default: 0 },
    hasSummary: { type: Boolean, default: false },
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

meetingSchema.index({ host: 1, status: 1 });

interface MeetingMethods {
  addParticipant(userId: Types.ObjectId | string, role?: 'host' | 'member'): void;
}

/** Add a user to the participant list if not already present. */
meetingSchema.methods.addParticipant = function addParticipant(
  this: MeetingDoc,
  userId: Types.ObjectId | string,
  role: 'host' | 'member' = 'member',
) {
  const id = userId.toString();
  const existing = this.participants.find((p) => p.user.toString() === id);
  if (!existing) {
    this.participants.push({ user: new Types.ObjectId(id), role, joinedAt: new Date() });
  }
};

type MeetingRaw = InferSchemaType<typeof meetingSchema>;
type MeetingModel = Model<MeetingRaw, Record<string, never>, MeetingMethods>;

export type MeetingDoc = HydratedDocument<MeetingRaw, MeetingMethods>;
export const Meeting = model<MeetingRaw, MeetingModel>('Meeting', meetingSchema);
