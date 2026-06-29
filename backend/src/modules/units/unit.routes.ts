import { Router } from 'express';
import { UnitController } from './unit.controller';

export const unitRoutes = Router();

// Rota pública para permitir listar unidades no cadastro antes do login.
unitRoutes.get('/', UnitController.list);
