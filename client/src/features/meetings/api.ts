import { api } from '@/lib/api';
import type { ChatMessage, Meeting, MeetingStatus } from '@/types';

export interface CreateMeetingInput {
  title: string;
  description?: string;
}

export async function createMeeting(input: CreateMeetingInput): Promise<Meeting> {
  const { data } = await api.post<{ meeting: Meeting }>('/meetings', input);
  return data.meeting;
}

export async function listMeetings(status?: MeetingStatus): Promise<Meeting[]> {
  const { data } = await api.get<{ meetings: Meeting[] }>('/meetings', {
    params: status ? { status } : undefined,
  });
  return data.meetings;
}

export async function getMeeting(id: string): Promise<Meeting> {
  const { data } = await api.get<{ meeting: Meeting }>(`/meetings/${id}`);
  return data.meeting;
}

export async function getMeetingByCode(code: string): Promise<Meeting> {
  const { data } = await api.get<{ meeting: Meeting }>(`/meetings/code/${code}`);
  return data.meeting;
}

export async function joinMeeting(id: string): Promise<Meeting> {
  const { data } = await api.post<{ meeting: Meeting }>(`/meetings/${id}/join`);
  return data.meeting;
}

export async function endMeeting(id: string): Promise<Meeting> {
  const { data } = await api.post<{ meeting: Meeting }>(`/meetings/${id}/end`);
  return data.meeting;
}

export async function deleteMeeting(id: string): Promise<void> {
  await api.delete(`/meetings/${id}`);
}

export async function getMeetingMessages(id: string): Promise<ChatMessage[]> {
  const { data } = await api.get<{ messages: ChatMessage[] }>(`/meetings/${id}/messages`);
  return data.messages;
}

export async function getMeetingNote(id: string): Promise<{ content: string }> {
  const { data } = await api.get<{ note: { content: string } }>(`/meetings/${id}/note`);
  return data.note;
}
