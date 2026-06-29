import { NextFunction, Request, Response } from 'express';

export function errorHandler(error: any, _req: Request, res: Response, _next: NextFunction) {
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Erro interno do servidor.';

  if (statusCode >= 500) {
    console.error(error);
  } else {
    console.warn(`${error.name || 'HandledError'}: ${message}`);
  }

  return res.status(statusCode).json({ message });
}
