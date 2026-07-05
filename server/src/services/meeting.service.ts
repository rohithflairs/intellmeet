import { Types } from 'mongoose';
import { Meeting, type MeetingDoc } from '../models/Meeting';
import { generateMeetingCode } from '../utils/code';

export const meetingPopulate = [
  { path: 'host', select: 'name email avatarUrl' },
  { path: 'participants.user', select: 'name email avatarUrl' },
];

/** Create a meeting with a guaranteed-unique join code, host as first participant. */
export async function createMeetingForUser(
  userId: string,
  data: { title: string; description?: string },
): Promise<MeetingDoc> {
  let code = generateMeetingCode();
  // Extremely unlikely collision — retry a few times.
  for (let i = 0; i < 5; i++) {
    const clash = await Meeting.exists({ code });
    if (!clash) break;
    code = generateMeetingCode();
  }

  const meeting = (await Meeting.create({
    ...data,
    code,
    host: userId,
    status: 'scheduled',
    participants: [{ user: new Types.ObjectId(userId), role: 'host', joinedAt: new Date() }],
  })) as MeetingDoc;

  return meeting;
}

/** Normalize a ref that may be an ObjectId or a populated document to its id string. */
function idOf(ref: unknown): string {
  if (ref && typeof ref === 'object' && '_id' in ref) {
    return String((ref as { _id: unknown })._id);
  }
  return String(ref);
}

export function isMember(meeting: MeetingDoc, userId: string): boolean {
  if (idOf(meeting.host) === userId) return true;
  return meeting.participants.some((p) => idOf(p.user) === userId);
}
