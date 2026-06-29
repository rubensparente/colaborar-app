import { Router } from 'express';
import { FollowController } from './follow.controller';
import { auth } from '../../middleware/auth';

export const followRoutes = Router();
followRoutes.use(auth);
followRoutes.post('/request/:targetId', FollowController.request);
followRoutes.get('/incoming', FollowController.incoming);
followRoutes.get('/outgoing', FollowController.outgoing);
followRoutes.post('/accept/:requestId', FollowController.accept);
followRoutes.post('/reject/:requestId', FollowController.reject);
followRoutes.delete('/:targetId', FollowController.unfollow);
