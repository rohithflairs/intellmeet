import { Link } from 'react-router-dom';
import { GripVertical, Trash2, Video } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { initials } from '@/lib/utils';
import type { Task } from '@/types';

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onDragStart: (id: string) => void;
}

export function TaskCard({ task, onDelete, onDragStart }: TaskCardProps) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', task.id);
        onDragStart(task.id);
      }}
      className="group cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex items-start gap-2">
        <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-snug">{task.title}</p>
          <div className="mt-2 flex items-center gap-2">
            {task.assignee ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Avatar className="h-6 w-6">
                    {task.assignee.avatarUrl && (
                      <AvatarImage src={task.assignee.avatarUrl} alt={task.assignee.name} />
                    )}
                    <AvatarFallback className="text-[10px]">
                      {initials(task.assignee.name)}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>{task.assignee.name}</TooltipContent>
              </Tooltip>
            ) : (
              <span className="text-xs text-muted-foreground">Unassigned</span>
            )}
            {task.sourceMeeting && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    to={`/app/history/${task.sourceMeeting}`}
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Video className="h-3.5 w-3.5" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent>From a meeting</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(task.id)}
          className="opacity-0 transition-opacity group-hover:opacity-100 text-muted-foreground hover:text-destructive"
          aria-label="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
