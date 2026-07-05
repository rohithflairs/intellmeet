import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Users, KanbanSquare, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { initials } from '@/lib/utils';
import { useCreateTeam, useTeams } from './hooks';
import { apiErrorMessage } from '@/lib/api';

const schema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  description: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

function CreateTeamDialog() {
  const [open, setOpen] = useState(false);
  const createMut = useCreateTeam();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) =>
    createMut.mutate(values, {
      onSuccess: () => {
        toast.success('Team created');
        setOpen(false);
        reset();
      },
      onError: (err) => toast.error(apiErrorMessage(err, 'Could not create team')),
    });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> New team
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a team</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="name">Team name</Label>
            <Input id="name" placeholder="Product Engineering" {...register('name')} aria-invalid={!!errors.name} />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" {...register('description')} />
          </div>
          <DialogFooter>
            <Button type="submit" disabled={createMut.isPending}>
              {createMut.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Create team
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TeamsPage() {
  const { data: teams, isLoading } = useTeams();

  return (
    <div>
      <PageHeader
        title="Teams & Tasks"
        description="Organize work on live Kanban boards. Turn meeting action items into tasks."
        actions={<CreateTeamDialog />}
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : teams && teams.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Link key={team.id} to={`/app/teams/${team.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="p-5">
                  <span className="mb-3 inline-grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                    <KanbanSquare className="h-5 w-5" />
                  </span>
                  <h3 className="font-semibold">{team.name}</h3>
                  {team.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {team.description}
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {team.members.slice(0, 5).map((m) => (
                        <Avatar key={m.id} className="h-7 w-7 border-2 border-background">
                          {m.avatarUrl && <AvatarImage src={m.avatarUrl} alt={m.name} />}
                          <AvatarFallback className="text-[10px]">{initials(m.name)}</AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3.5 w-3.5" /> {team.members.length}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
              <KanbanSquare className="h-6 w-6" />
            </span>
            <h3 className="font-semibold">No teams yet</h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create a team to start organizing tasks on a live Kanban board.
            </p>
            <div className="mt-4">
              <CreateTeamDialog />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
