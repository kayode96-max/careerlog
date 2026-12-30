import { Bot } from 'grammy';

export function createBot(token: string): Bot {
  return new Bot(token);
}

export async function sendTelegramReply(
  bot: Bot,
  chatId: number,
  text: string,
): Promise<void> {
  await bot.api.sendMessage(chatId, text);
}
