import { io, Socket } from 'socket.io-client';

let sock: Socket | null = null;
export function connectSocket(token?: string | null): Socket {
  if (sock && sock.connected) return sock;
  sock = io('/', { auth: token ? { token } : undefined, transports: ['websocket', 'polling'] });
  return sock;
}
