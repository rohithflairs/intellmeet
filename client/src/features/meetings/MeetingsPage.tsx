import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Video, LogIn, Users, MoreVertical, Trash2, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/store/auth';
import type { Meeting } from '@/types';
import { CreateMeetingDialog } from './CreateMeetingDialog';
import { useDeleteMeeting, useMeetings } from './hooks';
import { getMeetingByCode } from './api';
import { apiErrorMessage } from '@/lib/api';

const statusVariant: Record<Meeting['status'], 'success' | 'secondary' | 'outline'> = {
  live: 'success',
  scheduled: 'secondary',
  ended: 'outline',
};

function JoinByCode() {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    try {
      const meeting = await getMeetingByCode(code.trim().toLowerCase());
      navigate(`/app/meetings/${meeting.id}/room`);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'No meeting found for that code'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={join} className="flex items-center gap-2">
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter code (e.g. abc-mn5-pqx)"
        className="w-56"
        aria-label="Meeting code"
      />
      <Button type="submit" variant="outline" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
        Join
      </Button>
    </form>
  );
}

function MeetingCard({ meeting }: { meeting: Meeting }) {
  const user = useAuth((s) => s.user);
  const isHost = meeting.host.id === user?.id;
  const deleteMut = useDeleteMeeting();

  const remove = () =>
    deleteMut.mutate(meeting.id, {
      onSuccess: () => toast.success('Meeting deleted'),
      onError: (err) => toast.error(apiErrorMessage(err, 'Could not delete')),
    });

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-start gap-4 p-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Video className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold">{meeting.title}</h3>
            <Badge variant={statusVariant[meeting.status]} className="capitalize">
              {meeting.status}
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Hosted by {meeting.host.name} · {formatDistanceToNow(new Date(meeting.createdAt))} ago
          </p>
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" /> {meeting.participants.length}
            </span>
            <span className="font-mono">{meeting.code}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {meeting.status === 'ended' ? (
            <Button asChild variant="outline" size="sm">
              <Link to={`/app/history/${meeting.id}`}>
                <FileText className="h-4 w-4" /> Summary
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm">
              <Link to={`/app/meetings/${meeting.id}/room`}>Join</Link>
            </Button>
          )}
          {isHost && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Meeting options">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={remove} className="text-destructive focus:text-destructive">
                  <Trash2 className="h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function MeetingsPage() {
  const { data: meetings, isLoading } = useMeetings();

  return (
    <div>
      <PageHeader
        title="Meetings"
        description="Start an instant meeting or join with a code."
        actions={<CreateMeetingDialog />}
      />

      <div className="mb-6">
        <JoinByCode />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : meetings && meetings.length > 0 ? (
        <div className="space-y-3">
          {meetings.map((m) => (
            <MeetingCard key={m.id} meeting={m} />
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Video className="h-6 w-6" />
            </span>
            <h3 className="font-semibold">No meetings yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Start your first meeting to get real-time video, chat, shared notes, and an AI summary
              afterward.
            </p>
            <div className="mt-4">
              <CreateMeetingDialog />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
