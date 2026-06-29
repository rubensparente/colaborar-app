import { Router } from 'express';
import { z } from 'zod';
import { auth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { LikeController } from './like.controller';

const likeParamSchema = z.object({ params: z.object({ postId: z.string().min(1) }) });
export const likeRoutes = Router();

likeRoutes.post('/:postId/toggle', auth, validate(likeParamSchema), LikeController.toggle);
