import type pg from 'pg';

export type TelegramUser = {
  id: number;
  first_name?: string;
  is_bot?: boolean;
};

export type TelegramChat = {
  id: number;
  type: string;
};

export type TelegramMessage = {
  message_id: number;
  from?: TelegramUser;
  chat: TelegramChat;
  text?: string;
};

export type TelegramUpdate = {
  update_id: number;
  message?: TelegramMessage;
};

export type ProcessResult =
  | { status: 'duplicate' }
  | { status: 'ignored' }
  | { status: 'handled'; reply?: { chatId: number; text: string } };

const START_REPLY = 'Welcome to CareerLog. Send me something you achieved.';
const SAVED_REPLY = 'Saved. Skill suggestions and drafts are coming in the next stage.';

function isStartCommand(text: string | undefined): boolean {
  if (!text) return false;
  const command = text.trim().split(/\s+/, 1)[0] ?? '';
  return command === '/start' || command.startsWith('/start@');
}

async function upsertUser(client: pg.PoolClient, from: TelegramUser): Promise<string> {
  const result = await client.query<{ id: string }>(
    `insert into users (telegram_id, name)
     values ($1, $2)
     on conflict (telegram_id) do update set name = excluded.name
     returning id`,
    [from.id, from.first_name ?? null],
  );
  return result.rows[0].id;
}

export async function processTelegramUpdate(
  pool: pg.Pool,
  update: TelegramUpdate,
): Promise<ProcessResult> {
  if (!Number.isInteger(update.update_id)) {
    throw new Error('update_id is required');
  }

  const client = await pool.connect();
  try {
    await client.query('begin');

    const claimed = await client.query(
      `insert into processed_updates (update_id)
       values ($1)
       on conflict do nothing
       returning update_id`,
      [update.update_id],
    );

    if ((claimed.rowCount ?? 0) === 0) {
      await client.query('commit');
      return { status: 'duplicate' };
    }

    const message = update.message;
    const from = message?.from;
    const chat = message?.chat;
    const privateChat = chat?.type === 'private' && from && !from.is_bot;

    let reply: { chatId: number; text: string } | undefined;

    if (privateChat && message && from && chat) {
      const userId = await upsertUser(client, from);

      if (isStartCommand(message.text)) {
        reply = { chatId: chat.id, text: START_REPLY };
      } else if (typeof message.text === 'string' && message.text.trim().length > 0) {
        await client.query(
          `insert into activities (user_id, description)
           values ($1, $2)`,
          [userId, message.text],
        );
        reply = { chatId: chat.id, text: SAVED_REPLY };
      }
    }

    await client.query('commit');
    return reply ? { status: 'handled', reply } : { status: 'ignored' };
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}
