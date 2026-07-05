import { api } from '@/lib/api';
import type { Task, TaskStatus, Team } from '@/types';

export interface CreateTeamInput {
  name: string;
  description?: string;
}
export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  assignee?: string;
  sourceMeeting?: string;
}
export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  assignee?: string | null;
  order?: number;
}

export async function listTeams(): Promise<Team[]> {
  const { data } = await api.get<{ teams: Team[] }>('/teams');
  return data.teams;
}
export async function createTeam(input: CreateTeamInput): Promise<Team> {
  const { data } = await api.post<{ team: Team }>('/teams', input);
  return data.team;
}
export async function getTeam(id: string): Promise<Team> {
  const { data } = await api.get<{ team: Team }>(`/teams/${id}`);
  return data.team;
}
export async function addTeamMember(id: string, email: string): Promise<Team> {
  const { data } = await api.post<{ team: Team }>(`/teams/${id}/members`, { email });
  return data.team;
}

export async function listTasks(teamId: string): Promise<Task[]> {
  const { data } = await api.get<{ tasks: Task[] }>(`/teams/${teamId}/tasks`);
  return data.tasks;
}
export async function createTask(teamId: string, input: CreateTaskInput): Promise<Task> {
  const { data } = await api.post<{ task: Task }>(`/teams/${teamId}/tasks`, input);
  return data.task;
}
export async function updateTask(taskId: string, patch: UpdateTaskInput): Promise<Task> {
  const { data } = await api.patch<{ task: Task }>(`/teams/tasks/${taskId}`, patch);
  return data.task;
}
export async function deleteTask(taskId: string): Promise<void> {
  await api.delete(`/teams/tasks/${taskId}`);
}
