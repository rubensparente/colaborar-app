import { Server } from 'socket.io';
import { verifyToken } from './utils/jwt';

export function setupSocket(server: any, frontendUrl: string) {
  const io = new Server(server, { cors: { origin: frontendUrl || '*', credentials: true } });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Token ausente.'));
      const payload = verifyToken(token);
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('Token inválido.'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.user.id}`);
    socket.on('conversation:join', (conversationId: string) => socket.join(`conversation:${conversationId}`));
    socket.on('conversation:leave', (conversationId: string) => socket.leave(`conversation:${conversationId}`));
    socket.on('message:new', (message) => {
      if (message?.conversationId) io.to(`conversation:${message.conversationId}`).emit('message:new', message);
    });
  });

  return io;
}
