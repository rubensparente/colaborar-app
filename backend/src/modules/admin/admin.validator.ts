import { z } from 'zod';

export const updateUserSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    active: z.boolean().optional(),
    role: z.enum(['USER', 'ADMIN']).optional()
  })
});

export const createUnitSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(80),
    description: z.string().trim().max(160).optional().or(z.literal(''))
  })
});

export const updateUnitSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    name: z.string().trim().min(1).max(80).optional(),
    description: z.string().trim().max(160).optional(),
    active: z.boolean().optional()
  })
});

export const updateUserUnitsSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    unitIds: z.array(z.string().min(1))
  })
});
