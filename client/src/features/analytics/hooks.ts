import { useQuery } from '@tanstack/react-query';
import { getOverview } from './api';

export function useAnalyticsOverview() {
  return useQuery({ queryKey: ['analytics', 'overview'], queryFn: getOverview });
}
