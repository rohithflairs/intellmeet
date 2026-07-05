import { api } from '@/lib/api';

export interface AnalyticsOverview {
  totalMeetings: number;
  liveMeetings: number;
  endedMeetings: number;
  avgDurationSec: number;
  meetingsByDay: { label: string; count: number }[];
  actionItems: { done: number; open: number };
  teams: number;
  totalTasks: number;
  tasksByStatus: { todo: number; in_progress: number; done: number };
}

export async function getOverview(): Promise<AnalyticsOverview> {
  const { data } = await api.get<{ overview: AnalyticsOverview }>('/analytics/overview');
  return data.overview;
}
