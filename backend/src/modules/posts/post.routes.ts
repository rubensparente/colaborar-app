import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { auth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idParamSchema } from '../../validators/common.validator';
import { PostController } from './post.controller';
import { commentPostSchema, createPostSchema, deleteCommentSchema, updateCommentSchema, updatePostSchema } from './post.validator';

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`)
});
const upload = multer({ storage, limits: { fileSize: 30 * 1024 * 1024 } });

export const postRoutes = Router();

postRoutes.get('/', auth, PostController.feed);
postRoutes.post('/', auth, validate(createPostSchema), PostController.create);
postRoutes.post('/upload', auth, upload.single('file'), PostController.upload);
postRoutes.put('/:id', auth, validate(updatePostSchema), PostController.update);
postRoutes.post('/:id/comments', auth, validate(commentPostSchema), PostController.comment);
postRoutes.put('/comments/:commentId', auth, validate(updateCommentSchema), PostController.updateComment);
postRoutes.delete('/comments/:commentId', auth, validate(deleteCommentSchema), PostController.removeComment);
postRoutes.delete('/:id', auth, validate(idParamSchema), PostController.remove);
