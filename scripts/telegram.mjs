// Optional direct Telegram sender. Importing this module does not make a request.
import { spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Node versions differ in how fetch handles proxy settings. In proxy environments
// use the same curl rules as the project senders, including NO_PROXY. Do not retry
// on a different transport. The request may already have reached Telegram.
export async function telegramRequest(url, options) {
  if (!(process.env.HTTPS_PROXY || process.env.https_proxy || process.env.ALL_PROXY || process.env.all_proxy)) {
    return fetch(url, options);
  }
  if (!/^https:\/\/api\.telegram\.org\/bot[0-9]+:[\w-]+\/(?:getMe|getChat|getChatMember|sendMessage)$/.test(url)) {
    throw new Error('Unexpected Telegram endpoint.');
  }
  // Use stdin for both the URL and body. Never put either on the command line.
  const result = spawnSync('curl', [
    '-q', '--silent', '--max-time', '10', '--proto', '=https', '--header', 'Content-Type: application/json',
    '--write-out', '\\n%{http_code}', '--config', '-',
  ], {
    input: 'url = "' + url + '"\ndata = ' + JSON.stringify(options.body) + '\n',
    encoding: 'utf8', timeout: 12000, maxBuffer: 1024 * 1024,
  });
  if (result.error || result.status !== 0 || !result.stdout.endsWith('\n200')) {
    throw new Error('Telegram request through curl failed.');
  }
  return { ok: true, json: async () => JSON.parse(result.stdout.slice(0, -4)) };
}

class Failure extends Error {}
const requireThat = (ok, reason) => { if (!ok) throw new Failure(reason); };

function chatId(value, name) {
  const number = Number(value);
  requireThat(/^-?[1-9]\d*$/.test(value) && Number.isSafeInteger(number),
    `Set ${name} to the approved numeric chat ID.`);
  return number;
}

function canPost(chat, member) {
  if (member.status === 'creator') return true;
  if (chat.type === 'channel') {
    return member.status === 'administrator' && member.can_post_messages === true;
  }
  if (member.status === 'administrator') return true;
  if (member.status === 'restricted') return member.is_member === true && member.can_send_messages === true;
  return member.status === 'member' && chat.permissions?.can_send_messages === true;
}

async function readMessage(input, token) {
  requireThat(!input.isTTY, 'Pipe the approved message through standard input.');
  const chunks = [];
  let size = 0;
  for await (const chunk of input) {
    const bytes = Buffer.from(chunk);
    size += bytes.length;
    requireThat(size <= 16384, 'The message is too long.');
    chunks.push(bytes);
  }
  const text = new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)).trim();
  requireThat(text && text.length <= 4096, 'Provide 1 to 4096 characters of plain text.');
  requireThat(!text.includes(token) && !/https?:\/\/|tg:\/\/|www\.|\d{5,}:[\w-]{20,}/i.test(text),
    'Remove links and credentials from the message.');
  return text;
}

// Tests supply a fake transport. Never pass through API errors, request URLs or response bodies.
export async function telegram(args, env, input, request) {
  const [mode] = args;
  let sending = false;
  try {
    requireThat(args.length === 1 && ['check', 'routine', 'attention'].includes(mode),
      'Usage: node scripts/telegram.mjs check|routine|attention');
    const token = env.TELEGRAM_BOT_TOKEN;
    requireThat(/^[1-9]\d*:[\w-]+$/.test(token), 'Set TELEGRAM_BOT_TOKEN in the private environment.');
    const targets = {
      routine: chatId(env.TELEGRAM_ROUTINE_CHAT, 'TELEGRAM_ROUTINE_CHAT'),
      attention: chatId(env.TELEGRAM_ATTENTION_CHAT, 'TELEGRAM_ATTENTION_CHAT'),
    };
    requireThat(targets.routine !== targets.attention, 'Configure two different Telegram chats.');
    const text = mode === 'check' ? null : await readMessage(input, token);

    async function call(method, body = {}) {
      const response = await request(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.ok !== true || !data.result) throw new Error();
      return data.result;
    }

    const bot = await call('getMe');
    requireThat(bot.is_bot === true && bot.id === Number(token.split(':')[0]), 'Could not verify the bot.');
    for (const route of mode === 'check' ? Object.keys(targets) : [mode]) {
      const id = targets[route];
      const chat = await call('getChat', { chat_id: id });
      requireThat(chat.id === id && ['private', 'group', 'supergroup', 'channel'].includes(chat.type),
        `Could not verify the ${route} chat.`);
      if (chat.type === 'private') continue; // A direct chat has no group posting permissions.
      const member = await call('getChatMember', { chat_id: id, user_id: bot.id });
      requireThat(member.user?.id === bot.id && canPost(chat, member),
        `Could not verify posting permission in the ${route} chat.`);
    }
    if (mode === 'check') return 'Both chats checked. No message sent. Delivery is untested.';

    sending = true;
    const sent = await call('sendMessage', {
      chat_id: targets[mode], text, link_preview_options: { is_disabled: true },
    });
    if (sent.chat?.id !== targets[mode] || !Number.isSafeInteger(sent.message_id) || sent.message_id <= 0) {
      throw new Error();
    }
    return `Telegram accepted ${mode} message ${sent.message_id} in the configured chat.`;
  } catch (err) {
    if (sending) throw new Failure('Delivery unconfirmed. Check the selected chat before retrying.');
    if (err instanceof Failure) throw err;
    throw new Failure('Telegram verification or input failed. No message sent.');
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(await telegram(process.argv.slice(2), process.env, process.stdin, telegramRequest));
  } catch (err) {
    console.error(err instanceof Failure ? err.message : 'Telegram command failed.');
    process.exitCode = 1;
  }
}
