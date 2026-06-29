import { Router } from 'express';
import { auth } from '../../middleware/auth';
import { adminOnly } from '../../middleware/admin';
import { validate } from '../../middleware/validate';
import { AdminController } from './admin.controller';
import { updateUserSchema, createUnitSchema, updateUnitSchema, updateUserUnitsSchema } from './admin.validator';

export const adminRoutes = Router();

adminRoutes.use(auth, adminOnly);
adminRoutes.get('/dashboard', AdminController.dashboard);
adminRoutes.get('/users', AdminController.users);
adminRoutes.put('/users/:id', validate(updateUserSchema), AdminController.updateUser);
adminRoutes.get('/users/:id/units', AdminController.getUserUnits);
adminRoutes.put('/users/:id/units', validate(updateUserUnitsSchema), AdminController.updateUserUnits);
adminRoutes.get('/units', AdminController.listUnits);
adminRoutes.post('/units', validate(createUnitSchema), AdminController.createUnit);
adminRoutes.put('/units/:id', validate(updateUnitSchema), AdminController.updateUnit);
adminRoutes.get('/logs', AdminController.logs);
