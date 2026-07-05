import type { Request, Response } from 'express';
import { Meeting } from '../models/Meeting';
import { Message } from '../models/Message';
import { Note } from '../models/Note';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { createMeetingForUser, isMember, meetingPopulate } from '../services/meeting.service';
import type { CreateMeetingInput } from '../validators/meeting.validators';

export const createMeeting = asyncHandler(async (req: Request, res: Response) => {
  const { title, description } = req.body as CreateMeetingInput;
  const meeting = await createMeetingForUser(req.user!.id, { title, description });
  await meeting.populate(meetingPopulate);
  res.status(201).json({ meeting: meeting.toJSON() });
});

export const listMeetings = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.query as { status?: string };
  const filter: Record<string, unknown> = {
    $or: [{ host: req.user!.id }, { 'participants.user': req.user!.id }],
  };
  if (status && ['scheduled', 'live', 'ended'].includes(status)) filter.status = status;

  const meetings = await Meeting.find(filter).populate(meetingPopulate).sort({ createdAt: -1 }).limit(200);
  res.json({ meetings: meetings.map((m) => m.toJSON()) });
});

export const getMeeting = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id).populate(meetingPopulate);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (!isMember(meeting, req.user!.id)) throw ApiError.forbidden('You are not part of this meeting');
  res.json({ meeting: meeting.toJSON() });
});

/** Resolve a meeting by its join code (used before joining). */
export const getMeetingByCode = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findOne({ code: req.params.code.toLowerCase() }).populate(
    meetingPopulate,
  );
  if (!meeting) throw ApiError.notFound('No meeting found for that code');
  if (meeting.status === 'ended') throw ApiError.badRequest('This meeting has already ended');
  res.json({ meeting: meeting.toJSON() });
});

export const joinMeeting = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (meeting.status === 'ended') throw ApiError.badRequest('This meeting has already ended');

  meeting.addParticipant(req.user!.id);
  if (meeting.status === 'scheduled') {
    meeting.status = 'live';
    meeting.startedAt = new Date();
  }
  await meeting.save();
  await meeting.populate(meetingPopulate);
  res.json({ meeting: meeting.toJSON() });
});

export const endMeeting = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (meeting.host.toString() !== req.user!.id) throw ApiError.forbidden('Only the host can end the meeting');

  if (meeting.status !== 'ended') {
    meeting.status = 'ended';
    meeting.endedAt = new Date();
    const start = meeting.startedAt?.getTime() ?? meeting.endedAt.getTime();
    meeting.durationSec = Math.max(0, Math.round((meeting.endedAt.getTime() - start) / 1000));
    await meeting.save();
  }
  await meeting.populate(meetingPopulate);
  res.json({ meeting: meeting.toJSON() });
});

export const deleteMeeting = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (meeting.host.toString() !== req.user!.id) throw ApiError.forbidden('Only the host can delete the meeting');
  await Promise.all([
    Meeting.deleteOne({ _id: meeting._id }),
    Message.deleteMany({ meeting: meeting._id }),
    Note.deleteMany({ meeting: meeting._id }),
  ]);
  res.json({ message: 'Meeting deleted' });
});

export const getMessages = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (!isMember(meeting, req.user!.id)) throw ApiError.forbidden();
  const messages = await Message.find({ meeting: meeting._id })
    .populate('author', 'name avatarUrl')
    .sort({ createdAt: 1 })
    .limit(500);
  res.json({ messages: messages.map((m) => m.toJSON()) });
});

export const getNote = asyncHandler(async (req: Request, res: Response) => {
  const meeting = await Meeting.findById(req.params.id);
  if (!meeting) throw ApiError.notFound('Meeting not found');
  if (!isMember(meeting, req.user!.id)) throw ApiError.forbidden();
  const note = await Note.findOne({ meeting: meeting._id });
  res.json({ note: note ? note.toJSON() : { content: '' } });
});
