import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z.string().trim().min(2, 'Team name must be at least 2 characters').max(100),
  description: z.string().trim().max(500).optional().default(''),
});

export const addMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(200),
  description: z.string().trim().max(1000).optional().default(''),
  status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
  assignee: z.string().optional(),
  sourceMeeting: z.string().optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  assignee: z.string().nullable().optional(),
  order: z.number().optional(),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
