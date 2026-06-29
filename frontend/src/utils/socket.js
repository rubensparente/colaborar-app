import { io } from 'socket.io-client';
import { API_URL } from './api';

let socket;
export function getSocket() {
  const token = localStorage.getItem('token');
  if (!socket || socket.auth?.token !== token) {
    socket?.disconnect();
    socket = io(API_URL, { auth: { token }, autoConnect: !!token });
  }
  if (token && !socket.connected) socket.connect();
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
}
