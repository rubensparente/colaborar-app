import { z } from 'zod';

export const createReportSchema = z.object({
  body: z.object({ reason: z.string().min(3).max(300) }),
  params: z.object({ postId: z.string().min(1) })
});

export const updateReportSchema = z.object({
  body: z.object({ status: z.enum(['PENDING', 'REVIEWED', 'DISMISSED', 'REMOVED']) }),
  params: z.object({ id: z.string().min(1) })
});
