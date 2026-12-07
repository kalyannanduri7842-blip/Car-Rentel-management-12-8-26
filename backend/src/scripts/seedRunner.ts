import { connectDatabase, disconnectDatabase } from '../config/database';
import { runSeedIfEmpty } from './seedData';

async function main() {
  await connectDatabase();
  const ok = await runSeedIfEmpty();
  console.log(ok ? 'DRIVEHUB seed completed.' : 'Already populated.');
  await disconnectDatabase();
}
main().catch((e) => { console.error(e); process.exit(1); });
