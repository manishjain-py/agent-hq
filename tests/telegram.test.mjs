import assert from 'node:assert/strict';
import test from 'node:test';
import { Readable } from 'node:stream';
import { telegram } from '../scripts/telegram.mjs';

const config = {
  TELEGRAM_BOT_TOKEN: '7:offline',
  TELEGRAM_ROUTINE_CHAT: '-10',
  TELEGRAM_ATTENTION_CHAT: '-20',
};

function fixture(overrides = {}) {
  const calls = [];
  const replies = {
    getMe: () => ({ id: 7, is_bot: true }),
    getChat: id => ({ id, type: 'supergroup', permissions: { can_send_messages: true } }),
    getChatMember: () => ({ user: { id: 7 }, status: 'member' }),
    sendMessage: id => ({ chat: { id }, message_id: 42 }),
    ...overrides,
  };
  async function request(url, options) {
    const method = url.split('/').at(-1);
    const body = JSON.parse(options.body);
    calls.push({ method, body, redirect: options.redirect });
    const result = replies[method](body.chat_id);
    return { ok: true, json: async () => ({ ok: true, result }) };
  }
  const run = (mode, text = 'Update', env = config) =>
    telegram([mode], env, Readable.from([text]), request);
  return { run, calls };
}

test('check verifies both destinations without sending', async () => {
  const { calls, run } = fixture();
  assert.match(await run('check'), /No message sent/);
  assert.deepEqual(calls.map(c => [c.method, c.body.chat_id]), [
    ['getMe', undefined], ['getChat', -10], ['getChatMember', -10],
    ['getChat', -20], ['getChatMember', -20],
  ]);
  assert.ok(calls.every(c => c.redirect === 'error'));
  assert.equal(calls[2].body.user_id, 7);
});

for (const [mode, chat] of [['routine', -10], ['attention', -20]]) {
  test(`${mode} sends only once and confirms the receipt`, async () => {
    const { calls, run } = fixture();
    assert.match(await run(mode, 'आगे\n'), new RegExp(`${mode} message 42`));
    assert.deepEqual(calls.filter(c => c.method === 'sendMessage').map(c => c.body), [
      { chat_id: chat, text: 'आगे', link_preview_options: { is_disabled: true } },
    ]);
  });
}

test('invalid local input fails before any request', async () => {
  const { calls, run } = fixture();
  for (const env of [{}, { ...config, TELEGRAM_ROUTINE_CHAT: 'name' },
    { ...config, TELEGRAM_ROUTINE_CHAT: '-20' }, { ...config, TELEGRAM_ATTENTION_CHAT: '0' }]) {
    await assert.rejects(run('check', '', env));
  }
  await assert.rejects(run('send'));
  for (const text of ['   ', 'x'.repeat(4097), config.TELEGRAM_BOT_TOKEN, 'www.example']) {
    await assert.rejects(run('routine', text));
  }
  assert.equal(calls.length, 0);
});

test('wrong identities and missing posting rights stop the send', async () => {
  for (const overrides of [
    { getMe: () => ({ id: 8, is_bot: true }) },
    { getChat: () => ({ id: -11, type: 'group' }) },
    { getChat: id => ({ id, type: 'channel' }) },
    { getChat: id => ({ id, type: 'group', permissions: { can_send_messages: false } }) },
    { getChatMember: () => ({ user: { id: 8 }, status: 'administrator' }) },
    { getChatMember: () => ({ user: { id: 7 }, status: 'left' }) },
  ]) {
    const { run, calls } = fixture(overrides);
    await assert.rejects(run('routine'), /Could not verify/);
    assert.ok(!calls.some(c => c.method === 'sendMessage'));
  }
});

test('an administrator with explicit channel posting rights can post', async () => {
  const { run } = fixture({
    getChat: id => ({ id, type: 'channel' }),
    getChatMember: () => ({ user: { id: 7 }, status: 'administrator', can_post_messages: true }),
  });
  assert.match(await run('routine'), /accepted/);
});

test('ambiguous deliveries do not retry, switch chats or expose secrets', async () => {
  for (const sendMessage of [
    () => { throw new Error(config.TELEGRAM_BOT_TOKEN); },
    () => ({ chat: { id: -20 }, message_id: 42 }),
    () => ({ chat: { id: -10 }, message_id: 0 }),
    () => ({ chat: { id: -10 } }),
  ]) {
    const { run, calls } = fixture({ sendMessage });
    await assert.rejects(run('routine'), { message: 'Delivery unconfirmed. Check the selected chat before retrying.' });
    assert.equal(calls.filter(c => c.method === 'sendMessage').length, 1);
  }
});

test('network and Telegram errors never expose the request URL or error body', async () => {
  for (const request of [
    async url => { throw new Error(url); },
    async () => ({ ok: false }),
    async () => ({ ok: true, json: async () => ({ ok: false, description: config.TELEGRAM_BOT_TOKEN }) }),
  ]) {
    await assert.rejects(telegram(['check'], config, null, request),
      { message: 'Telegram verification or input failed. No message sent.' });
  }
});
