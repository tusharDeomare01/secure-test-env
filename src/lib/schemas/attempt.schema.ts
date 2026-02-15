import { z } from 'zod';

export const createAttemptSchema = z.object({
  candidateName: z.string().min(1, 'Candidate name is required').max(100),
  durationMinutes: z.number().min(1).max(180).optional().default(30),
});

export const submitAttemptSchema = z.object({
  answers: z.record(z.string(), z.string()),
  status: z.enum(['submitted', 'auto_submitted']),
});
