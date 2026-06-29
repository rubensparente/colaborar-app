import { Request, Response } from 'express';
import { UserService } from './user.service';

export const UserController = {
  async search(req: Request, res: Response) {
    const users = await UserService.search(req.user!.id, String(req.query.q || ''));
    res.json(users);
  }
};
