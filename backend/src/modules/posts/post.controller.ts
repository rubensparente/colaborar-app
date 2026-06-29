import { Request, Response } from 'express';
import { PostService } from './post.service';

export const PostController = {
  async feed(req: Request, res: Response) {
    const result = await PostService.feed(req.user!.id);
    return res.json(result);
  },
  async create(req: Request, res: Response) {
    const result = await PostService.create(req.user!.id, req.body);
    return res.status(201).json(result);
  },
  async update(req: Request, res: Response) {
    const result = await PostService.update(req.user!.id, req.params.id, req.body, req.user!.role === 'ADMIN');
    return res.json(result);
  },
  async upload(req: Request, res: Response) {
    const result = await PostService.upload(req.file);
    return res.status(201).json(result);
  },
  async comment(req: Request, res: Response) {
    const result = await PostService.comment(req.user!.id, req.params.id, req.body.content);
    return res.status(201).json(result);
  },
  async updateComment(req: Request, res: Response) {
    const result = await PostService.updateComment(req.user!.id, req.params.commentId, req.body.content, req.user!.role === 'ADMIN');
    return res.json(result);
  },
  async removeComment(req: Request, res: Response) {
    const result = await PostService.deleteComment(req.user!.id, req.params.commentId, req.user!.role === 'ADMIN');
    return res.json(result);
  },
  async remove(req: Request, res: Response) {
    const result = await PostService.delete(req.user!.id, req.params.id, req.user!.role === 'ADMIN');
    return res.json(result);
  }
};
