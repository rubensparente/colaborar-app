import { NextFunction, Request, Response } from 'express';

export function allowRoles(...roles: Array<'USER' | 'ADMIN'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as 'USER' | 'ADMIN')) {
      return res.status(403).json({ message: 'Permissão insuficiente.' });
    }
    return next();
  };
}
