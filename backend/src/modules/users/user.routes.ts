import { Router } from 'express';
import { UserController } from './user.controller';
import { auth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { searchUsersValidator } from './user.validator';

export const userRoutes = Router();
userRoutes.get('/search', auth, validate(searchUsersValidator), UserController.search);
