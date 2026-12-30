import Fastify, { type FastifyInstance } from 'fastify';
import type { Bot } from 'grammy';
import type pg from 'pg';
import { webhookSecretMatches } from './telegram/secret.js';
import { sendTelegramReply } from './telegram/bot.js';
import { processTelegramUpdate, type TelegramUpdate } from './telegram/updates.js';

export type AppDeps = {
  pool: pg.Pool;
  bot: Bot;
  webhookSecret: string;
  logger?: boolean;
};

export async function buildApp(deps: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({ logger: deps.logger ?? false });

  app.get('/health', async () => {
    await deps.pool.query('select 1');
    return { ok: true };
  });

  app.post('/webhooks/telegram', async (request, reply) => {
    const header = request.headers['x-telegram-bot-api-secret-token'];
    if (!webhookSecretMatches(header, deps.webhookSecret)) {
      return reply.code(401).send({ ok: false });
    }

    const update = request.body as TelegramUpdate | undefined;
    if (!update || typeof update !== 'object' || !Number.isInteger(update.update_id)) {
      return reply.code(400).send({ ok: false });
    }

    const result = await processTelegramUpdate(deps.pool, update);
    if (result.status === 'handled' && result.reply) {
      await sendTelegramReply(deps.bot, result.reply.chatId, result.reply.text);
    }

    return { ok: true };
  });

  // Prototype UI still calls these routes. Extraction belongs to Stage 2.
  app.post('/api/extract', async (_request, reply) => {
    return reply.code(501).send({
      error: 'Extraction is not available yet. Enter the details manually.',
    });
  });

  app.post('/api/parse-cv', async (_request, reply) => {
    return reply.code(501).send({
      error: 'CV import is not available yet. You can edit your profile fields above.',
    });
  });

  return app;
}
