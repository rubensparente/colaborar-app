import { z } from 'zod';

export const searchUsersValidator = z.object({
  query: z.object({
    q: z.string().trim().min(1, 'Informe um termo de busca.').max(80)
  })
});
