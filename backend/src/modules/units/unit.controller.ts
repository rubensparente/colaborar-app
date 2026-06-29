import { Request, Response } from 'express';
import { UnitService } from './unit.service';

export const UnitController = {
  async list(_req: Request, res: Response) {
    res.json(await UnitService.listActive());
  }
};
