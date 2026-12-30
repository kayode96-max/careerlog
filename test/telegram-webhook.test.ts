import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEST_WEBHOOK_SECRET, telegramUpdate, withTestApp } from './helpers.ts';

test('rejects a webhook request without the Telegram secret token', async () => {
  await withTestApp(async ({ inject, pool }) => {
    const response = await inject({
      method: 'POST',
      url: '/webhooks/telegram',
      payload: telegramUpdate({ update_id: 1, text: '/start' }),
    });

    assert.equal(response.statusCode, 401);
    const updates = await pool.query('select count(*)::int as n from processed_updates');
    assert.equal(updates.rows[0].n, 0);
  });
});

test('rejects a webhook request with the wrong secret token', async () => {
  await withTestApp(async ({ inject }) => {
    const response = await inject({
      method: 'POST',
      url: '/webhooks/telegram',
      headers: { 'x-telegram-bot-api-secret-token': 'wrong-secret' },
      payload: telegramUpdate({ update_id: 1, text: '/start' }),
    });

    assert.equal(response.statusCode, 401);
  });
});

test('/start creates the user once', async () => {
  await withTestApp(async ({ inject, pool, telegramCalls }) => {
    const payload = telegramUpdate({ update_id: 10, text: '/start' });
    const headers = { 'x-telegram-bot-api-secret-token': TEST_WEBHOOK_SECRET };

    const first = await inject({ method: 'POST', url: '/webhooks/telegram', headers, payload });
    const second = await inject({ method: 'POST', url: '/webhooks/telegram', headers, payload });

    assert.equal(first.statusCode, 200);
    assert.equal(second.statusCode, 200);

    const users = await pool.query('select telegram_id, name, conversation_state from users');
    assert.equal(users.rowCount, 1);
    assert.equal(Number(users.rows[0].telegram_id), 4242);
    assert.equal(users.rows[0].name, 'Ada');
    assert.equal(users.rows[0].conversation_state, 'idle');

    const processed = await pool.query('select update_id from processed_updates');
    assert.equal(processed.rowCount, 1);

    const activities = await pool.query('select count(*)::int as n from activities');
    assert.equal(activities.rows[0].n, 0);

    assert.equal(telegramCalls.length, 1);
    assert.equal(telegramCalls[0].method, 'sendMessage');
  });
});

test('a redelivered Telegram text update is saved only once', async () => {
  await withTestApp(async ({ inject, pool, telegramCalls }) => {
    const payload = telegramUpdate({
      update_id: 77,
      text: 'Finished the AWS Cloud Practitioner certificate',
    });
    const headers = { 'x-telegram-bot-api-secret-token': TEST_WEBHOOK_SECRET };

    const first = await inject({ method: 'POST', url: '/webhooks/telegram', headers, payload });
    const second = await inject({ method: 'POST', url: '/webhooks/telegram', headers, payload });
    const third = await inject({ method: 'POST', url: '/webhooks/telegram', headers, payload });

    assert.equal(first.statusCode, 200);
    assert.equal(second.statusCode, 200);
    assert.equal(third.statusCode, 200);

    const activities = await pool.query('select description from activities');
    assert.equal(activities.rowCount, 1);
    assert.equal(activities.rows[0].description, 'Finished the AWS Cloud Practitioner certificate');

    const processed = await pool.query('select update_id from processed_updates');
    assert.equal(processed.rowCount, 1);
    assert.equal(Number(processed.rows[0].update_id), 77);

    assert.equal(telegramCalls.length, 1);
  });
});

test('two different updates from the same user are both saved', async () => {
  await withTestApp(async ({ inject, pool }) => {
    const headers = { 'x-telegram-bot-api-secret-token': TEST_WEBHOOK_SECRET };

    await inject({
      method: 'POST',
      url: '/webhooks/telegram',
      headers,
      payload: telegramUpdate({ update_id: 1, text: 'First achievement' }),
    });
    await inject({
      method: 'POST',
      url: '/webhooks/telegram',
      headers,
      payload: telegramUpdate({ update_id: 2, text: 'Second achievement' }),
    });

    const activities = await pool.query('select description from activities order by id');
    assert.deepEqual(
      activities.rows.map((row) => row.description),
      ['First achievement', 'Second achievement'],
    );
  });
});
