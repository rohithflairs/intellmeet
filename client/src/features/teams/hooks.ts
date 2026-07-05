import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Team } from '@/types';
import {
  addTeamMember,
  createTask,
  createTeam,
  deleteTask,
  getTeam,
  listTasks,
  listTeams,
  updateTask,
  type CreateTaskInput,
  type CreateTeamInput,
  type UpdateTaskInput,
} from './api';

export const teamKeys = {
  all: ['teams'] as const,
  detail: (id: string) => ['teams', id] as const,
  tasks: (id: string) => ['teams', id, 'tasks'] as const,
};

export function useTeams() {
  return useQuery({ queryKey: teamKeys.all, queryFn: listTeams });
}
export function useTeam(id: string) {
  return useQuery({ queryKey: teamKeys.detail(id), queryFn: () => getTeam(id), enabled: !!id });
}
export function useTeamTasks(id: string) {
  return useQuery({ queryKey: teamKeys.tasks(id), queryFn: () => listTasks(id), enabled: !!id });
}

export function useCreateTeam() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTeamInput) => createTeam(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.all }),
  });
}

export function useAddMember(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => addTeamMember(teamId, email),
    onSuccess: (team: Team) => qc.setQueryData(teamKeys.detail(teamId), team),
  });
}

export function useCreateTask(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(teamId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.tasks(teamId) }),
  });
}

export function useUpdateTask(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, patch }: { taskId: string; patch: UpdateTaskInput }) =>
      updateTask(taskId, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.tasks(teamId) }),
  });
}

export function useDeleteTask(teamId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: () => qc.invalidateQueries({ queryKey: teamKeys.tasks(teamId) }),
  });
}
