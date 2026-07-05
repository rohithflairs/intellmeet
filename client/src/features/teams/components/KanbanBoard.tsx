import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Task, TaskStatus } from '@/types';
import { TaskCard } from './TaskCard';

const COLUMNS: { status: TaskStatus; label: string; accent: string }[] = [
  { status: 'todo', label: 'To do', accent: 'bg-muted-foreground/40' },
  { status: 'in_progress', label: 'In progress', accent: 'bg-chart-4' },
  { status: 'done', label: 'Done', accent: 'bg-success' },
];

interface KanbanBoardProps {
  tasks: Task[];
  onMove: (taskId: string, status: TaskStatus) => void;
  onDelete: (taskId: string) => void;
}

export function KanbanBoard({ tasks, onMove, onDelete }: KanbanBoardProps) {
  const draggingId = useRef<string | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);

  const handleDrop = (status: TaskStatus) => {
    const id = draggingId.current;
    setOverColumn(null);
    if (!id) return;
    const task = tasks.find((t) => t.id === id);
    if (task && task.status !== status) onMove(id, status);
    draggingId.current = null;
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {COLUMNS.map((col) => {
        const items = tasks.filter((t) => t.status === col.status);
        return (
          <div
            key={col.status}
            onDragOver={(e) => {
              e.preventDefault();
              setOverColumn(col.status);
            }}
            onDragLeave={() => setOverColumn((c) => (c === col.status ? null : c))}
            onDrop={() => handleDrop(col.status)}
            className={cn(
              'flex flex-col rounded-xl border border-border bg-secondary/40 p-3 transition-colors',
              overColumn === col.status && 'border-primary/50 bg-primary/5',
            )}
          >
            <div className="mb-3 flex items-center gap-2 px-1">
              <span className={cn('h-2 w-2 rounded-full', col.accent)} />
              <h3 className="text-sm font-semibold">{col.label}</h3>
              <span className="ml-auto rounded-full bg-background px-2 text-xs text-muted-foreground">
                {items.length}
              </span>
            </div>
            <div className="flex min-h-[120px] flex-1 flex-col gap-2">
              {items.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={onDelete}
                  onDragStart={(id) => (draggingId.current = id)}
                />
              ))}
              {items.length === 0 && (
                <p className="grid flex-1 place-items-center rounded-lg border border-dashed border-border/60 py-6 text-xs text-muted-foreground">
                  Drop tasks here
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
