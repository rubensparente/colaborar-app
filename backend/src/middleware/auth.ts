import { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/jwt';

export function auth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'Token não informado.' });

  const [, token] = header.split(' ');
  if (!token) return res.status(401).json({ message: 'Token inválido.' });

  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return res.status(401).json({ message: 'Token expirado ou inválido.' });
  }
}
