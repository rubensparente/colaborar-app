import { Request, Response } from 'express';
import { LikeService } from './like.service';

export const LikeController = {
  async toggle(req: Request, res: Response) {
    const result = await LikeService.toggle(req.user!.id, req.params.postId);
    return res.json(result);
  }
};
