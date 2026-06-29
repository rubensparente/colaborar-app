import { Router } from 'express';
import { AuthController } from './auth.controller';
import { validate } from '../../middleware/validate';
import { auth } from '../../middleware/auth';
import { registerSchema, loginSchema, updateProfileSchema } from './auth.validator';
import { idParamSchema } from '../../validators/common.validator';
import { asyncHandler } from '../../middleware/asyncHandler';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), asyncHandler(AuthController.register));
authRoutes.post('/login', validate(loginSchema), asyncHandler(AuthController.login));
authRoutes.get('/me', auth, asyncHandler(AuthController.me));
authRoutes.put('/me', auth, validate(updateProfileSchema), asyncHandler(AuthController.updateProfile));
authRoutes.get('/profile/:id', auth, validate(idParamSchema), asyncHandler(AuthController.profile));
authRoutes.post('/follow/:id', auth, validate(idParamSchema), asyncHandler(AuthController.follow));
authRoutes.delete('/follow/:id', auth, validate(idParamSchema), asyncHandler(AuthController.unfollow));
