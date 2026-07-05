import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Meeting } from '../models/Meeting';
import { Summary } from '../models/Summary';
import { Team } from '../models/Team';
import { Task } from '../models/Task';
import { asyncHandler } from '../utils/asyncHandler';

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export const overview = asyncHandler(async (req: Request, res: Response) => {
  const uid = req.user!.id;

  const meetings = await Meeting.find({
    $or: [{ host: uid }, { 'participants.user': uid }],
  }).select('status durationSec createdAt hasSummary');

  const ended = meetings.filter((m) => m.status === 'ended');
  const durations = ended.map((m) => m.durationSec ?? 0).filter((d) => d > 0);
  const avgDurationSec = durations.length
    ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
    : 0;

  // Meetings per day for the last 14 days.
  const buckets = new Map<string, number>();
  const labels: { date: string; label: string }[] = [];
  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = dayKey(d);
    buckets.set(key, 0);
    labels.push({ date: key, label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) });
  }
  meetings.forEach((m) => {
    const key = dayKey(new Date(m.createdAt as unknown as Date));
    if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
  });
  const meetingsByDay = labels.map((l) => ({ label: l.label, count: buckets.get(l.date) ?? 0 }));

  // Action-item completion across my meetings' summaries.
  const meetingIds = meetings.map((m) => m._id as Types.ObjectId);
  const summaries = await Summary.find({ meeting: { $in: meetingIds } }).select('actionItems');
  let aiDone = 0;
  let aiOpen = 0;
  summaries.forEach((s) =>
    s.actionItems.forEach((a) => (a.done ? (aiDone += 1) : (aiOpen += 1))),
  );

  // Teams + tasks by status.
  const teams = await Team.find({ $or: [{ owner: uid }, { members: uid }] }).select('_id');
  const teamIds = teams.map((t) => t._id as Types.ObjectId);
  const tasks = await Task.find({ team: { $in: teamIds } }).select('status');
  const tasksByStatus = {
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  res.json({
    overview: {
      totalMeetings: meetings.length,
      liveMeetings: meetings.filter((m) => m.status === 'live').length,
      endedMeetings: ended.length,
      avgDurationSec,
      meetingsByDay,
      actionItems: { done: aiDone, open: aiOpen },
      teams: teams.length,
      totalTasks: tasks.length,
      tasksByStatus,
    },
  });
});
