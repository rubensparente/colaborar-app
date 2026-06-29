import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export function validate(schema: AnyZodObject) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({ body: req.body, params: req.params, query: req.query });
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: 'Erro de validação.', errors: error.flatten() });
      }
      return next(error);
    }
  };
}
