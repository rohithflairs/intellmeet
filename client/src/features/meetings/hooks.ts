import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Meeting, MeetingStatus } from '@/types';
import {
  createMeeting,
  deleteMeeting,
  endMeeting,
  getMeeting,
  joinMeeting,
  listMeetings,
  type CreateMeetingInput,
} from './api';

export const meetingKeys = {
  all: ['meetings'] as const,
  list: (status?: MeetingStatus) => ['meetings', 'list', status ?? 'all'] as const,
  detail: (id: string) => ['meetings', 'detail', id] as const,
};

export function useMeetings(status?: MeetingStatus) {
  return useQuery({ queryKey: meetingKeys.list(status), queryFn: () => listMeetings(status) });
}

export function useMeeting(id: string) {
  return useQuery({ queryKey: meetingKeys.detail(id), queryFn: () => getMeeting(id), enabled: !!id });
}

export function useCreateMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateMeetingInput) => createMeeting(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: meetingKeys.all }),
  });
}

export function useJoinMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => joinMeeting(id),
    onSuccess: (m: Meeting) => {
      qc.invalidateQueries({ queryKey: meetingKeys.all });
      qc.setQueryData(meetingKeys.detail(m.id), m);
    },
  });
}

export function useEndMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => endMeeting(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: meetingKeys.all }),
  });
}

export function useDeleteMeeting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMeeting(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: meetingKeys.all }),
  });
}
