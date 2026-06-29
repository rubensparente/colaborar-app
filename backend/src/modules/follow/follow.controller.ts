import { Request, Response } from 'express';
import { FollowService } from './follow.service';

export const FollowController = {
  async request(req: Request, res: Response) {
    res.status(201).json(await FollowService.requestFollow(req.user!.id, req.params.targetId));
  },
  async incoming(req: Request, res: Response) {
    res.json(await FollowService.listIncoming(req.user!.id));
  },
  async outgoing(req: Request, res: Response) {
    res.json(await FollowService.listOutgoing(req.user!.id));
  },
  async accept(req: Request, res: Response) {
    res.json(await FollowService.accept(req.user!.id, req.params.requestId));
  },
  async reject(req: Request, res: Response) {
    res.json(await FollowService.reject(req.user!.id, req.params.requestId));
  },
  async unfollow(req: Request, res: Response) {
    res.json(await FollowService.unfollow(req.user!.id, req.params.targetId));
  }
};
