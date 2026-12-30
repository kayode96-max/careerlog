import 'dotenv/config';
import { createPool } from './db/pool.js';
import { migrate } from './db/migrate.js';

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

const pool = createPool(databaseUrl);

try {
  const applied = await migrate(pool);
  if (applied.length === 0) {
    console.log('No pending migrations.');
  } else {
    console.log(`Applied: ${applied.join(', ')}`);
  }
} finally {
  await pool.end();
}
