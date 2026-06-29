import { Request, Response } from 'express';
import { AuthService } from './auth.service';

export const AuthController = {
  async register(req: Request, res: Response) {
    const result = await AuthService.register(req.body);
    return res.status(201).json(result);
  },
  async login(req: Request, res: Response) {
    const result = await AuthService.login(req.body);
    return res.json(result);
  },
  async me(req: Request, res: Response) {
    const result = await AuthService.me(req.user!.id);
    return res.json(result);
  },
  async updateProfile(req: Request, res: Response) {
    const result = await AuthService.updateProfile(req.user!.id, req.body);
    return res.json(result);
  },
  async profile(req: Request, res: Response) {
    const result = await AuthService.getProfile(req.params.id, req.user?.id);
    return res.json(result);
  },
  async follow(req: Request, res: Response) {
    const result = await AuthService.follow(req.user!.id, req.params.id);
    return res.json(result);
  },
  async unfollow(req: Request, res: Response) {
    const result = await AuthService.unfollow(req.user!.id, req.params.id);
    return res.json(result);
  }
};
