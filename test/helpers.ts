import { Bot } from 'grammy';
import type pg from 'pg';
import { createPool } from '../src/db/pool.ts';
import { migrate } from '../src/db/migrate.ts';
import { buildApp } from '../src/app.ts';

export const TEST_WEBHOOK_SECRET = 'test-webhook-secret';
export const TEST_BOT_TOKEN = '123456:TESTTOKEN';

export function testDatabaseUrl(): string {
  return (
    process.env.TEST_DATABASE_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    'postgres://careerlog:careerlog@127.0.0.1:5432/careerlog_test'
  );
}

export async function resetTestDatabase(pool: pg.Pool): Promise<void> {
  await pool.query(`
    drop table if exists activity_skills cascade;
    drop table if exists drafts cascade;
    drop table if exists skills cascade;
    drop table if exists activities cascade;
    drop table if exists processed_updates cascade;
    drop table if exists users cascade;
    drop table if exists schema_migrations cascade;
  `);
  await migrate(pool);
}

export async function withTestApp<T>(
  fn: (ctx: {
    pool: pg.Pool;
    inject: Awaited<ReturnType<typeof buildApp>>['inject'];
    telegramCalls: Array<{ method: string; payload: unknown }>;
  }) => Promise<T>,
): Promise<T> {
  const pool = createPool(testDatabaseUrl());
  await resetTestDatabase(pool);

  const telegramCalls: Array<{ method: string; payload: unknown }> = [];
  const bot = new Bot(TEST_BOT_TOKEN);
  bot.api.config.use(async (_prev, method, payload) => {
    telegramCalls.push({ method, payload });
    return {
      ok: true,
      result: {
        message_id: telegramCalls.length,
        date: 0,
        chat: { id: (payload as { chat_id: number }).chat_id, type: 'private' },
        text: (payload as { text?: string }).text,
      },
    } as never;
  });

  const app = await buildApp({
    pool,
    bot,
    webhookSecret: TEST_WEBHOOK_SECRET,
  });

  try {
    return await fn({ pool, inject: app.inject.bind(app), telegramCalls });
  } finally {
    await app.close();
    await pool.end();
  }
}

export function telegramUpdate(overrides: {
  update_id: number;
  text?: string;
  telegramId?: number;
  chatType?: string;
}) {
  const telegramId = overrides.telegramId ?? 4242;
  return {
    update_id: overrides.update_id,
    message: {
      message_id: overrides.update_id,
      from: { id: telegramId, first_name: 'Ada', is_bot: false },
      chat: { id: telegramId, type: overrides.chatType ?? 'private' },
      text: overrides.text ?? 'Shipped the billing rewrite',
    },
  };
}
