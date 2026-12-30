import 'dotenv/config';
import { loadConfig } from './config.js';
import { createPool } from './db/pool.js';
import { migrate } from './db/migrate.js';
import { createBot } from './telegram/bot.js';
import { buildApp } from './app.js';

const config = loadConfig();
const pool = createPool(config.databaseUrl);
const bot = createBot(config.telegramBotToken);

await migrate(pool);

const app = await buildApp({
  pool,
  bot,
  webhookSecret: config.telegramWebhookSecret,
  logger: true,
});

const shutdown = async () => {
  await app.close();
  await pool.end();
};

process.on('SIGINT', () => {
  void shutdown().then(() => process.exit(0));
});
process.on('SIGTERM', () => {
  void shutdown().then(() => process.exit(0));
});

await app.listen({ port: config.port, host: '0.0.0.0' });
