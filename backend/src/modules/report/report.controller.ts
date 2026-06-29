import { Request, Response } from 'express';
import { ReportService } from './report.service';

export const ReportController = {
  async create(req: Request, res: Response) {
    const result = await ReportService.create(req.user!.id, req.params.postId, req.body.reason);
    return res.status(201).json(result);
  },
  async list(_req: Request, res: Response) {
    const result = await ReportService.list();
    return res.json(result);
  },
  async update(req: Request, res: Response) {
    const result = await ReportService.update(req.params.id, req.body.status, req.user!.id);
    return res.json(result);
  }
};
