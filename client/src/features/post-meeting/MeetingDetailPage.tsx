import { Link, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  Download,
  Printer,
  CheckSquare,
  Square,
  Clock,
  Users,
  ListTodo,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { useMeeting } from '@/features/meetings/hooks';
import { CreateTaskFromActionItem } from '@/features/teams/CreateTaskFromActionItem';
import { useGenerateSummary, useSummary, useToggleActionItem } from './hooks';
import { exportJson, exportMarkdown } from './export';

function formatDuration(sec = 0): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const h = Math.floor(m / 60);
  return h > 0 ? `${h}h ${m % 60}m` : `${m}m`;
}

export function MeetingDetailPage() {
  const { id = '' } = useParams();
  const { data: meeting, isLoading: meetingLoading } = useMeeting(id);
  const { data: summary, isLoading: summaryLoading, isError } = useSummary(id);
  const generateMut = useGenerateSummary(id);
  const toggleMut = useToggleActionItem(id);

  if (meetingLoading) {
    return <Skeleton className="h-64 w-full" />;
  }
  if (!meeting) {
    return <p className="text-sm text-muted-foreground">Meeting not found.</p>;
  }

  const generate = () =>
    generateMut.mutate(undefined, {
      onSuccess: () => toast.success('Summary generated'),
      onError: () => toast.error('Could not generate summary'),
    });

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/app/history"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to history
      </Link>

      <PageHeader
        title={meeting.title}
        description={`Hosted by ${meeting.host.name} · ${format(new Date(meeting.createdAt), 'MMM d, yyyy · HH:mm')}`}
        actions={
          summary && (
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="h-4 w-4" /> Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => exportMarkdown(meeting, summary)}>
                    Markdown (.md)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => exportJson(meeting, summary)}>
                    JSON (.json)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => window.print()}>
                    <Printer className="h-4 w-4" /> Print / Save as PDF
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-4 w-4" /> {formatDuration(meeting.durationSec)}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users className="h-4 w-4" /> {meeting.participants.length} participants
        </span>
        <span className="font-mono">{meeting.code}</span>
      </div>

      {summaryLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : isError || !summary ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="h-6 w-6" />
            </span>
            <h3 className="font-semibold">No AI summary yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Generate a summary and action items from this meeting&apos;s transcript, chat, and
              shared notes.
            </p>
            <Button className="mt-4" onClick={generate} disabled={generateMut.isPending}>
              {generateMut.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Generate AI summary
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="summary">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="actions">
                Action items
                {summary.actionItems.length > 0 && (
                  <span className="ml-1.5 rounded-full bg-primary/15 px-1.5 text-xs text-primary">
                    {summary.actionItems.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="transcript">Transcript</TabsTrigger>
            </TabsList>
            <Badge variant="outline" className="gap-1">
              <Sparkles className="h-3 w-3 text-primary" />
              {summary.provider === 'openai' ? 'OpenAI' : 'Local AI'}
            </Badge>
          </div>

          <TabsContent value="summary">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Meeting summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="whitespace-pre-wrap leading-relaxed text-foreground/90">
                  {summary.summary}
                </p>
                {summary.keyPoints.length > 0 && (
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">Key points</h4>
                    <ul className="space-y-1.5">
                      {summary.keyPoints.map((k, i) => (
                        <li key={i} className="flex gap-2 text-sm text-foreground/90">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                          {k}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="actions">
            <Card>
              <CardContent className="p-4">
                {summary.actionItems.length === 0 ? (
                  <div className="flex flex-col items-center py-10 text-center">
                    <ListTodo className="mb-2 h-6 w-6 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">No action items detected.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {summary.actionItems.map((item) => (
                      <li key={item.id} className="flex items-start gap-3 py-3">
                        <button
                          onClick={() => toggleMut.mutate({ itemId: item.id, done: !item.done })}
                          className="mt-0.5 text-muted-foreground hover:text-primary"
                          aria-label={item.done ? 'Mark not done' : 'Mark done'}
                        >
                          {item.done ? (
                            <CheckSquare className="h-5 w-5 text-primary" />
                          ) : (
                            <Square className="h-5 w-5" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className={cn('text-sm', item.done && 'text-muted-foreground line-through')}>
                            {item.text}
                          </p>
                          {item.assignee && (
                            <Badge variant="secondary" className="mt-1">
                              {item.assignee}
                            </Badge>
                          )}
                        </div>
                        <CreateTaskFromActionItem
                          text={item.text}
                          assigneeName={item.assignee}
                          sourceMeeting={meeting.id}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transcript">
            <Card>
              <CardContent className="p-4">
                <pre className="max-h-[60vh] overflow-auto whitespace-pre-wrap font-sans text-sm text-foreground/80">
                  {summary.transcript || 'No transcript captured.'}
                </pre>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
