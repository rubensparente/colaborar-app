import { z } from 'zod';

export const idParamSchema = z.object({
  params: z.object({ id: z.string().min(1) })
});

export const paginationSchema = z.object({
  query: z.object({
    page: z.string().optional(),
    limit: z.string().optional()
  })
});
