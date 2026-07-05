import { Link } from 'react-router-dom';
import { Video, Clock, CheckCircle2, KanbanSquare, ArrowRight, FileText, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { PageHeader } from '@/components/page-header';
import { StatTile } from '@/components/stat-tile';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/store/auth';
import { useAnalyticsOverview } from '@/features/analytics/hooks';
import { useMeetings } from '@/features/meetings/hooks';
import { CreateMeetingDialog } from '@/features/meetings/CreateMeetingDialog';

function formatDuration(sec = 0): string {
  if (sec === 0) return '—';
  const m = Math.round(sec / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
}

export function DashboardPage() {
  const user = useAuth((s) => s.user);
  const { data: overview, isLoading } = useAnalyticsOverview();
  const { data: meetings } = useMeetings();

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const recent = (meetings ?? []).slice(0, 4);

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Your meetings, tasks, and insights at a glance."
        actions={<CreateMeetingDialog />}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading || !overview ? (
          [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 w-full" />)
        ) : (
          <>
            <StatTile label="Total meetings" value={overview.totalMeetings} icon={Video} />
            <StatTile label="Open action items" value={overview.actionItems.open} icon={CheckCircle2} />
            <StatTile label="Active teams" value={overview.teams} icon={KanbanSquare} hint={`${overview.totalTasks} tasks`} />
            <StatTile label="Avg. meeting length" value={formatDuration(overview.avgDurationSec)} icon={Clock} />
          </>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Recent meetings</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link to="/app/meetings">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <div className="flex flex-col items-center py-10 text-center">
                <Video className="mb-2 h-6 w-6 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No meetings yet — start your first one.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 py-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                      <Video className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{m.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(m.createdAt))} ago
                      </p>
                    </div>
                    <Badge
                      variant={m.status === 'live' ? 'success' : m.status === 'ended' ? 'outline' : 'secondary'}
                      className="capitalize"
                    >
                      {m.status}
                    </Badge>
                    <Button asChild variant="ghost" size="sm">
                      <Link to={m.status === 'ended' ? `/app/history/${m.id}` : `/app/meetings/${m.id}/room`}>
                        {m.status === 'ended' ? <FileText className="h-4 w-4" /> : 'Join'}
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" /> AI meeting intelligence
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              End a meeting to get an automatic summary, key points, and action items you can turn
              into tasks in one click.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/app/history">
                <FileText className="h-4 w-4" /> View meeting history
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
