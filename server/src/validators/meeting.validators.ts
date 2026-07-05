import { z } from 'zod';

export const createMeetingSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(140),
  description: z.string().trim().max(1000).optional().default(''),
});

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
