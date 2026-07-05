import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ListPlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useTeams, teamKeys } from './hooks';
import { createTask } from './api';
import { apiErrorMessage } from '@/lib/api';

interface Props {
  text: string;
  assigneeName?: string;
  sourceMeeting: string;
}

/** Convert a meeting action item into a Kanban task on a chosen team. */
export function CreateTaskFromActionItem({ text, assigneeName, sourceMeeting }: Props) {
  const [open, setOpen] = useState(false);
  const [teamId, setTeamId] = useState<string>('');
  const [title, setTitle] = useState(text);
  const [saving, setSaving] = useState(false);
  const { data: teams } = useTeams();
  const qc = useQueryClient();

  const submit = async () => {
    if (!teamId) {
      toast.error('Choose a team');
      return;
    }
    setSaving(true);
    try {
      // Best-effort match of the action-item assignee to a team member.
      const team = teams?.find((t) => t.id === teamId);
      const match = assigneeName
        ? team?.members.find(
            (m) =>
              m.name.toLowerCase() === assigneeName.toLowerCase() ||
              m.name.split(' ')[0].toLowerCase() === assigneeName.toLowerCase(),
          )
        : undefined;

      await createTask(teamId, { title, assignee: match?.id, sourceMeeting });
      qc.invalidateQueries({ queryKey: teamKeys.tasks(teamId) });
      toast.success('Task created on the board');
      setOpen(false);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not create task'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Create task from action item">
              <ListPlus className="h-4 w-4" />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Create task</TooltipContent>
      </Tooltip>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create task from action item</DialogTitle>
          <DialogDescription>Add this action item to a team&apos;s Kanban board.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="task-title">Task</Label>
            <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Team</Label>
            <Select value={teamId} onValueChange={setTeamId}>
              <SelectTrigger>
                <SelectValue placeholder={teams?.length ? 'Choose a team' : 'No teams yet'} />
              </SelectTrigger>
              <SelectContent>
                {teams?.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {assigneeName && (
            <p className="text-xs text-muted-foreground">
              Suggested assignee: <span className="font-medium">{assigneeName}</span> (matched to a
              team member when possible)
            </p>
          )}
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={saving || !teamId}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Create task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
