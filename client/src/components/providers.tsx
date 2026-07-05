import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { queryClient } from '@/lib/query-client';
import { useTheme } from '@/store/theme';

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useTheme((s) => s.theme);
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={200}>
        {children}
        <Toaster theme={theme} position="top-right" richColors closeButton />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
