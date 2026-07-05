import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Meeting } from '../models/Meeting';
import { Message } from '../models/Message';
import { Note } from '../models/Note';
import { Summary } from '../models/Summary';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { isMember } from '../services/meeting.service';
import { generateIntelligence } from '../services/ai.service';

/** Build the best-available source text: transcript, augmented by chat + notes. */
async function buildSourceText(meetingId: Types.ObjectId, transcript: string, title: string) {
  let source = (transcript ?? '').trim();

  const [messages, note] = await Promise.all([
    Message.find({ meeting: meetingId }).populate('author', 'name').sort({ createdAt: 1 }),
    Note.findOne({ meeting: meetingId }),
  ]);
  const chatText = messages
    .map((m) => `${(m.author as unknown as { name: string })?.name ?? 'Someone'}: ${m.body}`)
    .join('\n');

  if (source.length < 40) {
    source = [source, chatText, note?.content].filter(Boolean).join('\n');
  }
  if (!source.trim()) source = `Meeting titled "${title}". No transcript was captured.`;
  return source;
}

export const generateSummary = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id).populate('participants.user', 'name').populate('host', 'name');
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (!isMember(meeting, req.user!.id)) throw ApiError.forbidden();

  const transcript = (req.body?.transcript as string) ?? '';
  const source = await buildSourceText(meeting._id, transcript, meeting.title);

  const participantNames = meeting.participants
    .map((p) => (p.user as unknown as { name?: string })?.name)
    .filter((n): n is string => !!n);

  const intel = await generateIntelligence(source, participantNames);

  const summary = await Summary.findOneAndUpdate(
    { meeting: meeting._id },
    {
      meeting: meeting._id,
      transcript: source,
      summary: intel.summary,
      keyPoints: intel.keyPoints,
      actionItems: intel.actionItems.map((a) => ({ text: a.text, assignee: a.assignee, done: false })),
      provider: intel.provider,
    },
    { upsert: true, new: true },
  );

  if (!meeting.hasSummary) {
    meeting.hasSummary = true;
    await meeting.save();
  }

  res.status(201).json({ summary: summary!.toJSON() });
});

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (!isMember(meeting, req.user!.id)) throw ApiError.forbidden();

  const summary = await Summary.findOne({ meeting: meeting._id });
  if (!summary) throw ApiError.notFound('No summary generated yet');
  res.json({ summary: summary.toJSON() });
});

export const toggleActionItem = asyncHandler(async (req: Request, res: Response) => {
  const { id, itemId } = req.params;
  const meeting = await Meeting.findById(id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (!isMember(meeting, req.user!.id)) throw ApiError.forbidden();

  const summary = await Summary.findOne({ meeting: meeting._id });
  if (!summary) throw ApiError.notFound('No summary found');

  const items = summary.actionItems as unknown as Types.DocumentArray<{
    _id: Types.ObjectId;
    text: string;
    assignee: string;
    done: boolean;
  }>;
  const item = items.id(itemId);
  if (!item) throw ApiError.notFound('Action item not found');
  item.done = Boolean(req.body?.done);
  await summary.save();
  res.json({ summary: summary.toJSON() });
});
