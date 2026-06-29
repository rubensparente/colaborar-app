import { z } from 'zod';

export const createGroupValidator = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(80)
  })
});

export const sendMessageValidator = z.object({
  body: z.object({ content: z.string().trim().min(1).max(2000) })
});

export const addParticipantsValidator = z.object({
  params: z.object({ conversationId: z.string().min(1) }),
  body: z.object({ participantIds: z.array(z.string().min(1)).min(1) })
});
