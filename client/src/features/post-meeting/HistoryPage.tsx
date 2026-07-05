import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Search, FileText, Clock, Users, Sparkles, History } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useMeetings } from '@/features/meetings/hooks';

function formatDuration(sec = 0): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
}

export function HistoryPage() {
  const { data: meetings, isLoading } = useMeetings('ended');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!meetings) return [];
    const q = query.trim().toLowerCase();
    if (!q) return meetings;
    return meetings.filter(
      (m) => m.title.toLowerCase().includes(q) || m.code.toLowerCase().includes(q),
    );
  }, [meetings, query]);

  return (
    <div>
      <PageHeader
        title="Meeting history"
        description="Recordings, transcripts, AI summaries, and action items from past meetings."
      />

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search meetings…"
          className="pl-9"
          aria-label="Search meetings"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((m) => (
            <Link key={m.id} to={`/app/history/${m.id}`} className="block">
              <Card className="transition-shadow hover:shadow-md">
                <CardContent className="flex items-center gap-4 p-5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold">{m.title}</h3>
                      {m.hasSummary && (
                        <Badge variant="secondary" className="gap-1">
                          <Sparkles className="h-3 w-3 text-primary" /> AI summary
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>{format(new Date(m.createdAt), 'MMM d, yyyy · HH:mm')}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {formatDuration(m.durationSec)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {m.participants.length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <History className="h-6 w-6" />
            </span>
            <h3 className="font-semibold">No past meetings</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Once you end a meeting, its summary and action items will appear here.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
