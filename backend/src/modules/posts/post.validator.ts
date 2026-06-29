import { z } from 'zod';

export const createPostSchema = z.object({
  body: z.object({
    content: z.string().min(1).max(1000),
    mediaUrl: z.string().optional(),
    mediaType: z.enum(['image', 'video']).optional(),
    visibility: z.enum(['PUBLIC', 'UNITS']).default('PUBLIC'),
    unitIds: z.array(z.string().min(1)).optional().default([])
  }).superRefine((data, ctx) => {
    if (data.visibility === 'UNITS' && (!data.unitIds || data.unitIds.length === 0)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Selecione ao menos uma unidade.', path: ['unitIds'] });
    }
  })
});

export const updatePostSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: z.object({
    content: z.string().min(1).max(1000),
    visibility: z.enum(['PUBLIC', 'UNITS']).default('PUBLIC'),
    unitIds: z.array(z.string().min(1)).optional().default([])
  }).superRefine((data, ctx) => {
    if (data.visibility === 'UNITS' && (!data.unitIds || data.unitIds.length === 0)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Selecione ao menos uma unidade.', path: ['unitIds'] });
    }
  })
});

export const commentPostSchema = z.object({
  body: z.object({ content: z.string().min(1).max(500) }),
  params: z.object({ id: z.string().min(1) })
});

export const updateCommentSchema = z.object({
  params: z.object({ commentId: z.string().min(1) }),
  body: z.object({ content: z.string().min(1).max(500) })
});

export const deleteCommentSchema = z.object({
  params: z.object({ commentId: z.string().min(1) })
});
