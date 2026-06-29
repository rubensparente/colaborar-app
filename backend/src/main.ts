import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { authRoutes } from './modules/auth/auth.routes';
import { postRoutes } from './modules/posts/post.routes';
import { likeRoutes } from './modules/likes/like.routes';
import { adminRoutes } from './modules/admin/admin.routes';
import { reportRoutes } from './modules/report/report.routes';
import { errorHandler } from './middleware/errorHandler';
import { createServer } from 'http';
import { setupSocket } from './socket';
import { userRoutes } from './modules/users/user.routes';
import { followRoutes } from './modules/follow/follow.routes';
import { chatRoutes } from './modules/chat/chat.routes';
import { unitRoutes } from './modules/units/unit.routes';

const app = express();
const port = Number(process.env.PORT || 3333);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || 'uploads')));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/auth', authRoutes);
app.use('/posts', postRoutes);
app.use('/likes', likeRoutes);
app.use('/admin', adminRoutes);
app.use('/reports', reportRoutes);
app.use('/users', userRoutes);
app.use('/follow', followRoutes);
app.use('/chat', chatRoutes);
app.use('/units', unitRoutes);
app.use(errorHandler);

const server = createServer(app);
setupSocket(server, process.env.FRONTEND_URL || '*');
server.listen(port, () => console.log(`Backend rodando em http://localhost:${port}`));
