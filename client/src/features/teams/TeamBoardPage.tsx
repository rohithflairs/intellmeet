import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Users } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { initials } from '@/lib/utils';
import { createSocket } from '@/lib/socket';
import type { TaskStatus } from '@/types';
import { KanbanBoard } from './components/KanbanBoard';
import { AddTaskDialog } from './components/AddTaskDialog';
import { AddMemberDialog } from './components/AddMemberDialog';
import { teamKeys, useDeleteTask, useTeam, useTeamTasks, useUpdateTask } from './hooks';
import { apiErrorMessage } from '@/lib/api';

export function TeamBoardPage() {
  const { id = '' } = useParams();
  const qc = useQueryClient();
  const { data: team, isLoading: teamLoading } = useTeam(id);
  const { data: tasks, isLoading: tasksLoading } = useTeamTasks(id);
  const updateMut = useUpdateTask(id);
  const deleteMut = useDeleteTask(id);

  // Live board sync across all viewers.
  useEffect(() => {
    if (!id) return;
    const socket = createSocket();
    socket.emit('kanban:join', { teamId: id });
    const invalidate = () => qc.invalidateQueries({ queryKey: teamKeys.tasks(id) });
    socket.on('kanban:task-updated', invalidate);
    socket.on('kanban:task-deleted', invalidate);
    return () => {
      socket.emit('kanban:leave', { teamId: id });
      socket.disconnect();
    };
  }, [id, qc]);

  const onMove = (taskId: string, status: TaskStatus) =>
    updateMut.mutate(
      { taskId, patch: { status } },
      { onError: (err) => toast.error(apiErrorMessage(err, 'Could not move task')) },
    );

  const onDelete = (taskId: string) =>
    deleteMut.mutate(taskId, {
      onError: (err) => toast.error(apiErrorMessage(err, 'Could not delete task')),
    });

  if (teamLoading) return <Skeleton className="h-96 w-full" />;
  if (!team) return <p className="text-sm text-muted-foreground">Team not found.</p>;

  return (
    <div>
      <Link
        to="/app/teams"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All teams
      </Link>

      <PageHeader
        title={team.name}
        description={team.description || 'Drag tasks across columns — changes sync live.'}
        actions={
          <div className="flex items-center gap-2">
            <AddMemberDialog teamId={team.id} />
            <AddTaskDialog team={team} />
          </div>
        }
      />

      <div className="mb-6 flex items-center gap-2">
        <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
          <Users className="h-4 w-4" /> Members
        </span>
        <div className="flex -space-x-2">
          {team.members.map((m) => (
            <Tooltip key={m.id}>
              <TooltipTrigger asChild>
                <Avatar className="h-7 w-7 border-2 border-background">
                  {m.avatarUrl && <AvatarImage src={m.avatarUrl} alt={m.name} />}
                  <AvatarFallback className="text-[10px]">{initials(m.name)}</AvatarFallback>
                </Avatar>
              </TooltipTrigger>
              <TooltipContent>{m.name}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>

      {tasksLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <KanbanBoard tasks={tasks ?? []} onMove={onMove} onDelete={onDelete} />
      )}
    </div>
  );
}
