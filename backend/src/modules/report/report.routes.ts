import { Router } from 'express';
import { auth } from '../../middleware/auth';
import { adminOnly } from '../../middleware/admin';
import { validate } from '../../middleware/validate';
import { ReportController } from './report.controller';
import { createReportSchema, updateReportSchema } from './report.validator';

export const reportRoutes = Router();

reportRoutes.post('/:postId', auth, validate(createReportSchema), ReportController.create);
reportRoutes.get('/', auth, adminOnly, ReportController.list);
reportRoutes.put('/:id', auth, adminOnly, validate(updateReportSchema), ReportController.update);
