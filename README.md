# CareerLog

Free assistant: send an achievement, confirm facts and skills, approve a post, keep your CV current. LinkedIn publishes only after approval. X is draft only.

This repository is at **Stage 1 (Foundation)**. A Telegram message is saved once, even if Telegram redelivers the same update.

## Architecture

Telegram / web → Fastify API → PostgreSQL + pg-boss queue → worker → LLM, LinkedIn, CV files.

Stage 1 implements the API, webhook, schema, `/start`, and update deduplication. The worker, extraction, drafts, LinkedIn, CV export, and authenticated web app come in later stages.

The React screens in `src/web/` and the HTML in `design/` are the Stage 6 prototype. They still use local demo data. Extraction and CV import are not wired to the API yet.

## Rules

- No invented facts
- Only user-confirmed skills
- Nothing published without approval
- Encrypt tokens
- Users only reach their own records
- Secrets stay in `.env`

## Setup

1. Install Node.js 22+ and PostgreSQL.
2. Copy the example env file and fill it in:

   ```bash
   cp .env.example .env
   ```

3. Create the database, install packages, and apply migrations:

   ```bash
   createdb careerlog
   npm install
   npm run migrate
   ```

4. Start the API:

   ```bash
   npm start
   ```

5. Expose port 3000 over HTTPS, then register the Telegram webhook:

   ```bash
   curl "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook?url=${HTTPS_URL}/webhooks/telegram&secret_token=${TELEGRAM_WEBHOOK_SECRET}"
   ```

Optional: preview the Stage 6 UI prototype with `npm run web:dev`.

## Tests

Tests need PostgreSQL. They use `TEST_DATABASE_URL` when set.

```bash
npm test
```

Covered now:

- X draft links encode reserved characters
- The webhook rejects a missing or wrong secret token
- `/start` creates the Telegram user
- A redelivered update is stored only once

## Docs

- [docs/PROJECT.md](docs/PROJECT.md) — product spec, architecture, stages
- [docs/AI_BUILD_PROMPTS.md](docs/AI_BUILD_PROMPTS.md) — per-stage build instructions
- [docs/STITCH_PROMPT.md](docs/STITCH_PROMPT.md) — web app design brief (Stage 6)

## What you must set up

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `TELEGRAM_BOT_TOKEN` | Token from BotFather |
| `TELEGRAM_WEBHOOK_SECRET` | Secret Telegram sends with each webhook |
| `PORT` | API port, default `3000` |
| `TEST_DATABASE_URL` | Optional separate database for tests |
