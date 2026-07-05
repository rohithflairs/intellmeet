import { api } from '@/lib/api';
import type { MeetingSummary } from '@/types';

export async function generateSummary(
  meetingId: string,
  transcript?: string,
): Promise<MeetingSummary> {
  const { data } = await api.post<{ summary: MeetingSummary }>(`/meetings/${meetingId}/summary`, {
    transcript,
  });
  return data.summary;
}

export async function getSummary(meetingId: string): Promise<MeetingSummary> {
  const { data } = await api.get<{ summary: MeetingSummary }>(`/meetings/${meetingId}/summary`);
  return data.summary;
}

export async function toggleActionItem(
  meetingId: string,
  itemId: string,
  done: boolean,
): Promise<MeetingSummary> {
  const { data } = await api.patch<{ summary: MeetingSummary }>(
    `/meetings/${meetingId}/summary/action-items/${itemId}`,
    { done },
  );
  return data.summary;
}
