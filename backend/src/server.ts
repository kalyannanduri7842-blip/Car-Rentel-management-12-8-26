import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createApp } from './app';
import { connectDatabase, getDatabaseMode } from './config/database';
import { env } from './config/env';
import { runSeedIfEmpty } from './scripts/seedData';
import { attachSocketServer } from './sockets/socketManager';

async function bootstrap() {
  await connectDatabase();
  await runSeedIfEmpty();

  const app = createApp();
  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: { origin: env.corsOrigin.split(',').map((s) => s.trim()), credentials: true },
  });
  attachSocketServer(io);

  server.listen(env.port, () => {
    console.log(`[DRIVEHUB Backend] Running at http://localhost:${env.port} | DB=${getDatabaseMode()} | Swagger=/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('[DRIVEHUB Backend] Startup failed:', err);
  process.exit(1);
});
