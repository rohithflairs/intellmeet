import mongoose, { Types } from 'mongoose';
import { connectDb, disconnectDb } from '../config/db';
import { logger } from '../config/logger';
import { User } from '../models/User';
import { Meeting } from '../models/Meeting';
import { Summary } from '../models/Summary';
import { Team } from '../models/Team';
import { Task } from '../models/Task';
import { generateMeetingCode } from '../utils/code';
import { localSummarize } from '../services/ai.service';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../services/auth.service';

const SAMPLE_MEETINGS = [
  {
    title: 'Q3 Product Roadmap Planning',
    daysAgo: 12,
    durationSec: 2760,
    transcript:
      'Welcome everyone to the Q3 roadmap planning session. We reviewed the top priorities for the quarter and aligned on three key initiatives. Aarav will prepare the deployment plan by Friday and share it with the team. Priya needs to review the new API design before implementation begins. We agreed to ship the real-time collaboration feature next sprint. Diego should finalize the onboarding mockups this week. The team also discussed improving performance and reducing latency across the platform.',
  },
  {
    title: 'Weekly Engineering Sync',
    daysAgo: 9,
    durationSec: 1820,
    transcript:
      'Quick sync on current sprint progress. The authentication refactor is complete and merged. Sofia will run a full regression test suite before the release. We need to address the flaky socket tests. Kenji is going to set up the staging environment by Wednesday. Overall the sprint is on track and we should hit our deadline.',
  },
  {
    title: 'Design Review — Dashboard v2',
    daysAgo: 6,
    durationSec: 2400,
    transcript:
      'We walked through the new dashboard designs. The team loved the cleaner layout and the analytics section. Diego will incorporate the feedback on spacing and typography. Priya should validate the chart accessibility with a screen reader. We decided to move the activity feed to the right sidebar. Action item: finalize the color palette by end of week.',
  },
  {
    title: 'Customer Feedback Retrospective',
    daysAgo: 3,
    durationSec: 1980,
    transcript:
      'We reviewed customer feedback from the last release. Users want faster load times and better mobile support. Aarav will investigate the bundle size and propose optimizations. We should prioritize the mobile responsive fixes. Sofia needs to reproduce the reported bugs and file tickets. The team agreed to schedule a follow-up next week.',
  },
  {
    title: 'Sprint Planning — Real-Time Features',
    daysAgo: 1,
    durationSec: 3120,
    transcript:
      'Planning the next sprint focused on real-time features. We scoped WebRTC video, live chat, and shared notes. Kenji will handle the Socket.io scaling with Redis. Priya is going to build the chat UI with typing indicators. We need to define the signaling protocol clearly. Diego should design the in-meeting controls. Everyone is excited about this milestone.',
  },
];

export async function seed() {
  await connectDb();
  logger.info('🌱 Seeding database…');

  await Promise.all([
    User.deleteMany({}),
    Meeting.deleteMany({}),
    Summary.deleteMany({}),
    Team.deleteMany({}),
    Task.deleteMany({}),
  ]);

  // ── Users ──
  const demo = await User.create({
    name: 'Demo User',
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
    role: 'admin',
    title: 'Product Lead',
  });
  const teammates = await User.create([
    { name: 'Aarav Sharma', email: 'aarav@intellmeet.app', password: 'password123', title: 'Engineering Manager', role: 'admin' },
    { name: 'Priya Nair', email: 'priya@intellmeet.app', password: 'password123', title: 'Senior Developer' },
    { name: 'Diego Martins', email: 'diego@intellmeet.app', password: 'password123', title: 'Product Designer' },
    { name: 'Sofia Rossi', email: 'sofia@intellmeet.app', password: 'password123', title: 'QA Engineer' },
    { name: 'Kenji Watanabe', email: 'kenji@intellmeet.app', password: 'password123', title: 'DevOps Engineer' },
  ]);
  const everyone = [demo, ...teammates];
  const names = everyone.map((u) => u.name);

  // ── Team + tasks ──
  const team = await Team.create({
    name: 'Product Engineering',
    description: 'Core team building the IntellMeet platform.',
    owner: demo._id,
    members: everyone.map((u) => u._id),
  });

  const taskSeed: { title: string; status: 'todo' | 'in_progress' | 'done'; assignee: Types.ObjectId }[] = [
    { title: 'Prepare Q3 deployment plan', status: 'in_progress', assignee: teammates[0]._id },
    { title: 'Review new API design', status: 'todo', assignee: teammates[1]._id },
    { title: 'Finalize onboarding mockups', status: 'in_progress', assignee: teammates[2]._id },
    { title: 'Run full regression test suite', status: 'todo', assignee: teammates[3]._id },
    { title: 'Set up staging environment', status: 'done', assignee: teammates[4]._id },
    { title: 'Optimize frontend bundle size', status: 'todo', assignee: teammates[0]._id },
    { title: 'Design in-meeting controls', status: 'in_progress', assignee: teammates[2]._id },
    { title: 'Ship authentication refactor', status: 'done', assignee: teammates[1]._id },
    { title: 'Define WebRTC signaling protocol', status: 'todo', assignee: demo._id },
    { title: 'Add Redis Socket.io adapter', status: 'todo', assignee: teammates[4]._id },
  ];
  const byStatus: Record<string, number> = { todo: 0, in_progress: 0, done: 0 };
  await Task.create(
    taskSeed.map((t) => ({
      team: team._id,
      title: t.title,
      status: t.status,
      assignee: t.assignee,
      createdBy: demo._id,
      order: byStatus[t.status]++,
    })),
  );

  // ── Past meetings + AI summaries ──
  for (const sample of SAMPLE_MEETINGS) {
    const createdAt = new Date(Date.now() - sample.daysAgo * 24 * 60 * 60 * 1000);
    const endedAt = new Date(createdAt.getTime() + sample.durationSec * 1000);
    const participants = everyone
      .slice(0, 3 + Math.floor(Math.random() * 3))
      .map((u, i) => ({ user: u._id, role: i === 0 ? 'host' : 'member', joinedAt: createdAt }));

    const meeting = await Meeting.create({
      title: sample.title,
      code: generateMeetingCode(),
      host: demo._id,
      status: 'ended',
      participants,
      startedAt: createdAt,
      endedAt,
      durationSec: sample.durationSec,
      hasSummary: true,
    });
    // Backdate timestamps for realistic analytics.
    await Meeting.updateOne({ _id: meeting._id }, { $set: { createdAt } }, { timestamps: false });

    const intel = localSummarize(sample.transcript, names);
    await Summary.create({
      meeting: meeting._id,
      transcript: sample.transcript,
      summary: intel.summary,
      keyPoints: intel.keyPoints,
      actionItems: intel.actionItems.map((a, idx) => ({ ...a, done: idx % 3 === 0 })),
      provider: 'local',
    });
  }

  logger.info(`   • ${everyone.length} users (demo: ${DEMO_EMAIL} / ${DEMO_PASSWORD})`);
  logger.info(`   • 1 team with ${taskSeed.length} tasks`);
  logger.info(`   • ${SAMPLE_MEETINGS.length} past meetings with AI summaries`);
  return { demo, team };
}

if (require.main === module) {
  seed()
    .then(async () => {
      logger.info('✅ Seed complete.');
      await disconnectDb();
      await mongoose.connection.close();
      process.exit(0);
    })
    .catch(async (err) => {
      logger.error({ err }, 'Seed failed');
      await disconnectDb();
      process.exit(1);
    });
}
