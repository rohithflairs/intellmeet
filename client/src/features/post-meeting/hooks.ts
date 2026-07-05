import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { MeetingSummary } from '@/types';
import { generateSummary, getSummary, toggleActionItem } from './api';

export const summaryKeys = {
  detail: (meetingId: string) => ['summary', meetingId] as const,
};

export function useSummary(meetingId: string) {
  return useQuery({
    queryKey: summaryKeys.detail(meetingId),
    queryFn: () => getSummary(meetingId),
    enabled: !!meetingId,
    retry: false,
  });
}

export function useGenerateSummary(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (transcript?: string) => generateSummary(meetingId, transcript),
    onSuccess: (summary: MeetingSummary) => qc.setQueryData(summaryKeys.detail(meetingId), summary),
  });
}

export function useToggleActionItem(meetingId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, done }: { itemId: string; done: boolean }) =>
      toggleActionItem(meetingId, itemId, done),
    onSuccess: (summary: MeetingSummary) => qc.setQueryData(summaryKeys.detail(meetingId), summary),
  });
}
