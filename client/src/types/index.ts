export type Role = 'admin' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  title?: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}

export type MeetingStatus = 'scheduled' | 'live' | 'ended';

export interface Participant {
  user: Pick<User, 'id' | 'name' | 'email' | 'avatarUrl'>;
  role: 'host' | 'member';
  joinedAt?: string;
}

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  code: string;
  host: Pick<User, 'id' | 'name' | 'email' | 'avatarUrl'>;
  status: MeetingStatus;
  participants: Participant[];
  startedAt?: string;
  endedAt?: string;
  durationSec?: number;
  hasSummary?: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  meeting: string;
  author: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  body: string;
  createdAt: string;
}

export interface ActionItem {
  id: string;
  text: string;
  assignee?: string;
  done: boolean;
}

export interface MeetingSummary {
  id: string;
  meeting: string;
  transcript: string;
  summary: string;
  keyPoints: string[];
  actionItems: ActionItem[];
  provider: 'openai' | 'local';
  createdAt: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  team: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignee?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  order: number;
  sourceMeeting?: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  members: Pick<User, 'id' | 'name' | 'email' | 'avatarUrl'>[];
  owner: string;
  createdAt: string;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
