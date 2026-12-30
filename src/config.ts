export type AppConfig = {
  databaseUrl: string;
  telegramBotToken: string;
  telegramWebhookSecret: string;
  port: number;
};

function required(name: string, value: string | undefined): string {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    throw new Error(`${name} is required`);
  }
  return trimmed;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error('PORT must be a positive integer');
  }

  return {
    databaseUrl: required('DATABASE_URL', env.DATABASE_URL),
    telegramBotToken: required('TELEGRAM_BOT_TOKEN', env.TELEGRAM_BOT_TOKEN),
    telegramWebhookSecret: required('TELEGRAM_WEBHOOK_SECRET', env.TELEGRAM_WEBHOOK_SECRET),
    port,
  };
}
