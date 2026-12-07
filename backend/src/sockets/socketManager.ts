import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

let ioRef: SocketIOServer | null = null;

export function attachSocketServer(io: SocketIOServer): void {
  ioRef = io;
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (token) {
      try {
        const p = jwt.verify(token, env.jwtAccessSecret) as { sub: string; role: string };
        socket.data.userId = p.sub;
        socket.data.role = p.role;
      } catch {
        // Allow anonymous handshake while gating user rooms below
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.data.userId) socket.join(`user:${socket.data.userId}`);
    socket.on('booking:subscribe', (bookingId: string) => {
      if (bookingId) socket.join(`booking:${bookingId}`);
    });
  });
}

export function emitSocket(room: string, event: string, data: unknown): void {
  if (ioRef) ioRef.to(room).emit(event, data);
}
