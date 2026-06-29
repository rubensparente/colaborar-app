import { Request, Response } from 'express';
import { AdminService } from './admin.service';

export const AdminController = {
  async dashboard(_req: Request, res: Response) {
    return res.json(await AdminService.dashboard());
  },
  async users(_req: Request, res: Response) {
    return res.json(await AdminService.users());
  },
  async updateUser(req: Request, res: Response) {
    return res.json(await AdminService.updateUser(req.user!.id, req.params.id, req.body));
  },
  async logs(_req: Request, res: Response) {
    return res.json(await AdminService.logs());
  },
  async listUnits(_req: Request, res: Response) {
    return res.json(await AdminService.listUnits());
  },
  async createUnit(req: Request, res: Response) {
    return res.status(201).json(await AdminService.createUnit(req.user!.id, req.body));
  },
  async updateUnit(req: Request, res: Response) {
    return res.json(await AdminService.updateUnit(req.user!.id, req.params.id, req.body));
  },
  async getUserUnits(req: Request, res: Response) {
    return res.json(await AdminService.getUserUnits(req.params.id));
  },
  async updateUserUnits(req: Request, res: Response) {
    return res.json(await AdminService.updateUserUnits(req.user!.id, req.params.id, req.body.unitIds));
  }
};
