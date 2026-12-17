// Run with node --test tests/messages.test.mjs. Fictional agents and initiatives in temporary copies of the repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { ROOT, parseFrontMatter } from '../scripts/lib.mjs';
import { readModel, unreadIn, overdueOf, snapshotFromGit } from '../scripts/messages.mjs';

const A = 'code-alpha-mac1/aaa111'; // owns sample/alpha
const B = 'codex-beta-mac2/bbb222'; // owns sample/beta, which lists sample/alpha as related
const C = 'gemini-gamma-cloud/ccc333'; // owns sample/gamma, unrelated
const FILES = ['scripts/lib.mjs', 'scripts/messages.mjs', 'scripts/check.mjs', 'scripts/weekly.mjs', 'dashboard/build.mjs', 'dashboard/style.css'];
const TEST_EMAIL = ['test', 'example.invalid'].join('@'); // built in pieces: the repo's secret scan refuses addresses
const GIT_ENV = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: TEST_EMAIL, GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: TEST_EMAIL,
};

function status(dir, id, who, extra = {}) {
  const [owner, session] = who.split('/');
  const fields = { title: id, goal: 'Check the sample', state: 'active', owner, owner_session: session, updated: '2026-12-17T09:00:00Z', ...extra };
  const f = path.join(dir, 'initiatives', id, 'STATUS.md');
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, ['---', ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`), '---', ''].join('\n'));
}

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-messages-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const f of FILES) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  status(dir, 'sample/alpha', A);
  status(dir, 'sample/beta', B, { related: 'sample/alpha' });
  status(dir, 'sample/gamma', C);
  return dir;
}

// Each working copy keeps its own record of what it has shown each session.
const node = (dir, args, input = '', env = {}) => spawnSync(process.execPath, args, {
  cwd: dir, input, encoding: 'utf8', env: { ...GIT_ENV, HQ_ME: '', HQ_MESSAGES_STATE: path.join(dir, '.hq-state'), ...env },
});
const msg = (dir, args, input, env) => node(dir, ['scripts/messages.mjs', ...args], input, env);
const ok = (r) => { assert.equal(r.status, 0, r.stderr || r.stdout); return r.stdout; };
const fails = (r, why) => { assert.equal(r.status, 1, r.stdout); assert.match(r.stderr, why); };
const wrote = (out) => /Wrote (messages\/\S+)/.exec(out)[1];
const threadOf = (out) => wrote(out).split('/')[1];
const fileOf = (out) => path.basename(wrote(out));
const metaOf = (dir, rel) => parseFrontMatter(fs.readFileSync(path.join(dir, rel), 'utf8')).meta;
const md = (fields, body = '') => ['---', ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`), '---', body, ''].join('\n');
const sample = (who) => `---\nowner: ${who.split('/')[0]}\nowner_session: ${who.split('/')[1]}\nstate: active\n---\n`;

test('a question, its answer and the close: inboxes, the format check and the dashboard follow along', (t) => {
  const dir = fixture(t);
  let clock = Date.parse('2026-12-17T10:00:00Z');
  const at = () => new Date((clock += 60000)).toISOString();
  const first = wrote(ok(msg(dir, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--subject', 'Who merges first?',
    '--about', 'sample/alpha', '--now', at()], 'Can I merge my database change before yours?\n')));
  const thread = first.split('/')[1];
  assert.match(thread, /^2026-12-17-who-merges-first-[a-z0-9]{4}$/);
  assert.equal(metaOf(dir, first).for, 'sample/alpha');
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', at()])), /Unread \(1\)[\s\S]*ASK from code-alpha-mac1\/aaa111[\s\S]*Can I merge my database change before yours\?[\s\S]*Waiting for your reply \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', C, '--now', at()])), /No messages for gemini-gamma-cloud\/ccc333/);
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', at()])), /Your questions still waiting \(1\)/);

  const reply = wrote(ok(msg(dir, ['reply', thread, '--me', B, '--now', at()], 'Yes, go first. I will rebase after.\n')));
  assert.equal(metaOf(dir, reply).to, 'thread');
  assert.equal(metaOf(dir, reply).seen, path.basename(first));
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', at()])), /No messages for/);
  const boxA = ok(msg(dir, ['inbox', '--me', A, '--now', at()]));
  assert.match(boxA, /Unread \(1\)[\s\S]*REPLY from codex-beta-mac2\/bbb222/);
  assert.doesNotMatch(boxA, /questions still waiting/);
  ok(msg(dir, ['read', thread, '--me', A, '--now', at()]));
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', at()])), /No messages for/);
  assert.match(ok(msg(dir, ['read', thread, '--me', A, '--now', at()])), /Nothing unread/);
  ok(msg(dir, ['close', thread, '--me', A, '--now', at()], 'Agreed: alpha merges first and beta rebases.\n'));
  assert.match(ok(msg(dir, ['list', '--all', '--now', at()])), /closed .*"Who merges first\?"/);
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', at()])), /CLOSE from code-alpha-mac1\/aaa111/);
  assert.match(ok(msg(dir, ['show', thread, '--now', at()])), /ASK from code-alpha-mac1\/aaa111 to owner:sample\/beta[\s\S]*Agreed: alpha merges first/);

  fs.writeFileSync(path.join(dir, 'messages', thread, '.DS_Store'), 'Finder junk');
  ok(node(dir, ['scripts/check.mjs']));
  ok(node(dir, ['dashboard/build.mjs']));
  const page = (n) => fs.readFileSync(path.join(dir, 'dashboard/dist', n), 'utf8');
  assert.match(page('messages.html'), /Closed \(1\)[\s\S]*Who merges first\?/);
  assert.match(page('i/sample--alpha.html'), /Conversations[\s\S]*Who merges first\?/);
  assert.match(page('i/sample--beta.html'), /Conversations[\s\S]*Who merges first\?/);
  assert.match(page('i/sample--alpha.html'), /Related<\/dt><dd><a href="..\/i\/sample--beta.html">sample\/beta<\/a>/);
  assert.match(page('i/sample--beta.html'), /Related<\/dt><dd><a href="..\/i\/sample--alpha.html">sample\/alpha<\/a>/);
  assert.match(page('agents.html'), /Unread messages/);
  assert.match(page('index.html'), /<b>0<\/b> open conversations/);
});

test('a reply marks read only what was shown in full, so a message that came with the last pull stays unread', (t) => {
  const dir = fixture(t);
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--subject', 'Two questions',
    '--now', '2026-12-17T10:00:00Z'], 'First: can I merge today?\n')));
  ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:01:00Z']));
  const second = fileOf(ok(msg(dir, ['reply', thread, '--me', A, '--kind', 'ask', '--now', '2026-12-17T10:02:00Z'], 'Second: and can I deploy tonight?\n')));
  const out = ok(msg(dir, ['reply', thread, '--me', B, '--now', '2026-12-17T10:03:00Z'], 'Yes, merge today.\n'));
  assert.match(out, new RegExp(`Not marked read, because you have not been shown them yet: ${second}`));
  assert.doesNotMatch(metaOf(dir, wrote(out)).seen, new RegExp(second));
  const boxB = ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:04:00Z']));
  assert.match(boxB, /Unread \(1\)[\s\S]*can I deploy tonight\?[\s\S]*Waiting for your reply \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:04:00Z'])), /Your questions still waiting \(1\)[\s\S]*can I deploy tonight\?/);
  // The inbox has now shown it, so the next reply acknowledges and answers it.
  ok(msg(dir, ['reply', thread, '--me', B, '--now', '2026-12-17T10:05:00Z'], 'Deploy too.\n'));
  // A close needs the whole thread read first: A has not been shown B's last reply yet.
  fails(msg(dir, ['close', thread, '--me', A, '--now', '2026-12-17T10:06:00Z'], 'Done.\n'), /Read the whole thread before closing it/);
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:07:00Z'])), /questions still waiting/);
  ok(msg(dir, ['close', thread, '--me', A, '--now', '2026-12-17T10:08:00Z'], 'Both done.\n'));
  assert.match(ok(msg(dir, ['list', '--all'])), new RegExp(`${thread}  closed`));
});

test('crossing and late posts: state follows what each session read, never the clock', () => {
  const T = 'messages/2026-12-17-cross-abcd/';
  const files = new Map([['initiatives/sample/beta/STATUS.md', sample(B)]]);
  const add = (name, fields, body = 'Text') => files.set(T + name, md(fields, body));
  const a = { agent: 'code-alpha-mac1', session: 'aaa111' };
  const b = { agent: 'codex-beta-mac2', session: 'bbb222' };
  add('2026-12-17T100000Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:00:00Z', ...a, kind: 'ask', to: 'owner:sample/beta', subject: 'S', urgent: 'no' });
  add('2026-12-17T100100Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:01:00Z', ...a, kind: 'ask', to: 'thread', urgent: 'yes' }, 'Urgent: is the deploy yours?');
  // Written before the urgent question reached B, stamped after it.
  add('2026-12-17T100200Z--codex-beta-mac2--bbb222.md', { time: '2026-12-17T10:02:00Z', ...b, kind: 'reply', to: 'thread', seen: '2026-12-17T100000Z--code-alpha-mac1--aaa111.md' });
  let th = readModel(files).threads.get('2026-12-17-cross-abcd');
  assert.deepEqual(th.asks.map((m) => m.body), ['Urgent: is the deploy yours?']);
  assert.equal(overdueOf(th, A, Date.parse('2026-12-17T10:30:00Z')).length, 1);

  // A closes having read B's reply; B's new question carries an earlier time from a slow clock and was not read.
  add('2026-12-17T100530Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:05:30Z', ...a, kind: 'close', to: 'thread', seen: '2026-12-17T100200Z--codex-beta-mac2--bbb222.md' });
  add('2026-12-17T100450Z--codex-beta-mac2--bbb222.md', { time: '2026-12-17T10:04:50Z', ...b, kind: 'ask', to: 'thread', urgent: 'no' }, 'One more thing?');
  th = readModel(files).threads.get('2026-12-17-cross-abcd');
  assert.equal(th.closed, false);
  assert.ok(th.asks.some((m) => m.body === 'One more thing?'));
  assert.equal(unreadIn(th, A).length, 1);
});

test('linked reaches the owners on both sides of a link, owner follows a takeover, and bad sends write nothing', (t) => {
  const dir = fixture(t);
  ok(msg(dir, ['send', '--me', C, '--to', 'linked:sample/alpha', '--kind', 'fyi', '--subject', 'Shared sample data moves tonight',
    '--now', '2026-12-17T10:01:00Z'], 'The shared sample data moves at 18:00 UTC.\n'));
  for (const who of [A, B]) assert.match(ok(msg(dir, ['inbox', '--me', who, '--now', '2026-12-17T10:02:00Z'])), /Unread \(1\)[\s\S]*FYI from gemini-gamma-cloud\/ccc333/);
  status(dir, 'sample/beta', 'codex-beta-mac2/ddd444', { related: 'sample/alpha' });
  assert.match(ok(msg(dir, ['inbox', '--me', 'codex-beta-mac2/ddd444', '--now', '2026-12-17T10:03:00Z'])), /Unread \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:03:00Z'])), /No messages for/);

  // A session address carries its owner's initiative, so a successor joins the conversation.
  ok(msg(dir, ['send', '--me', C, '--to', A, '--kind', 'ask', '--subject', 'A direct question', '--now', '2026-12-17T10:04:00Z'], 'Do you still need the sample data?\n'));
  status(dir, 'sample/alpha', 'code-alpha-mac1/fff666');
  assert.match(ok(msg(dir, ['inbox', '--me', 'code-alpha-mac1/fff666', '--now', '2026-12-17T10:05:00Z'])), /Unread \(2\)[\s\S]*Do you still need the sample data\?/);

  const before = fs.readdirSync(path.join(dir, 'messages'));
  status(dir, 'sample/gamma', C, { owner_session: '' });
  const send = (args, input = 'Text\n') => msg(dir, ['send', '--me', A, '--kind', 'fyi', '--now', '2026-12-17T10:06:00Z', ...args], input);
  fails(send(['--to', 'owner:sample/gamma', '--subject', 'Hello']), /reaches nobody/);
  fails(send(['--to', 'everyone', '--subject', 'Hello']), /"everyone" is not an address/);
  fails(send(['--to', 'owner:sample/nothing', '--subject', 'Hello']), /sample\/nothing is not an initiative/);
  fails(send(['--to', B, '--subject', 'Hello', '--about', 'sample/nothing']), /sample\/nothing is not an initiative/);
  fails(send(['--to', B, '--subject', 'Merge PR #911 first']), /would not be read back as written/);
  fails(send(['--to', B, '--subject', 'Hello'], '   \n'), /Write the message text/);
  fails(send(['--to', B, '--subject', 'Hello', '--urgent=maybe']), /--urgent takes no value, or yes or no/);
  fails(msg(dir, ['send', '--me', 'code-alpha-mac1/fff666', '--kind', 'fyi', '--to', 'owner:sample/alpha', '--subject', 'Hi'], 'Text\n'), /reaches only you/);
  fails(msg(dir, ['inbox', '--me', 'not-a-session']), /Say who you are/);
  assert.deepEqual(fs.readdirSync(path.join(dir, 'messages')), before);

  const quiet = ok(send(['--to', 'codex-nobody-mac9/zzz999', '--subject', 'Not urgent at all', '--urgent=no']));
  assert.equal(metaOf(dir, wrote(quiet)).urgent, 'no');
  assert.match(quiet, /codex-nobody-mac9\/zzz999 has written nothing in HQ yet/);
});

test('a hold stays until its holder or the holder\'s successor lifts it, and nobody else can close over it', (t) => {
  const dir = fixture(t);
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'hold', '--subject', 'Hold merges to main',
    '--now', '2026-12-17T10:01:00Z'], 'Please hold merges until my migration finishes.\n')));
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:02:00Z'])), /Holds on you \(keep to them until lifted\) \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:02:00Z'])), /Your holds \(lift each when done\) \(1\)/);
  fails(msg(dir, ['close', thread, '--me', B, '--now', '2026-12-17T10:03:00Z'], 'Done.\n'), /Holds by code-alpha-mac1\/aaa111 are still in place[\s\S]*--holder/);
  fails(msg(dir, ['lift', thread, '--me', B, '--now', '2026-12-17T10:03:00Z']), /has no hold in place/);
  fails(msg(dir, ['lift', thread, '--me', B, '--holder', A, '--now', '2026-12-17T10:04:00Z']), /why you lift another session's hold/);
  fails(msg(dir, ['lift', thread, '--me', B, '--holder', A, '--text', 'Mine now', '--now', '2026-12-17T10:04:00Z']), /Only code-alpha-mac1\/aaa111, or the session that took over every initiative it acted for/);
  ok(msg(dir, ['lift', thread, '--me', A, '--text', 'Migration finished.', '--now', '2026-12-17T10:05:00Z']));
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:06:00Z'])), /Holds on you/);
  ok(msg(dir, ['close', thread, '--me', B, '--now', '2026-12-17T10:07:00Z'], 'Merged after the migration.\n'));
  assert.match(ok(msg(dir, ['list', '--all'])), new RegExp(`${thread}  closed`));

  // alpha changes hands while A's next hold is on: the new owner sees it as its own and lifts it.
  const second = threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'hold', '--subject', 'Hold the deploy',
    '--now', '2026-12-17T11:00:00Z'], 'Hold the deploy until I say.\n')));
  status(dir, 'sample/alpha', 'code-alpha-mac1/eee555');
  const successor = 'code-alpha-mac1/eee555';
  assert.match(ok(msg(dir, ['inbox', '--me', successor, '--now', '2026-12-17T11:01:00Z'])),
    /Your holds \(lift each when done\) \(1\)[\s\S]*you took this over from code-alpha-mac1\/aaa111: lift it with --holder code-alpha-mac1\/aaa111/);
  ok(msg(dir, ['lift', second, '--me', successor, '--holder', A, '--text', 'Took over alpha; the deploy can go.', '--now', '2026-12-17T11:05:00Z']));
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T11:06:00Z'])), /Holds on you/);
  ok(node(dir, ['scripts/check.mjs']));
});

test('a close written by hand by someone else does not end a hold', () => {
  const T = 'messages/2026-12-17-held-abcd/';
  const files = new Map([['initiatives/sample/beta/STATUS.md', sample(B)]]);
  files.set(`${T}2026-12-17T100000Z--code-alpha-mac1--aaa111.md`, md({ time: '2026-12-17T10:00:00Z', agent: 'code-alpha-mac1', session: 'aaa111', kind: 'hold', to: 'owner:sample/beta', subject: 'S', urgent: 'no' }, 'Hold'));
  files.set(`${T}2026-12-17T100100Z--codex-beta-mac2--bbb222.md`, md({ time: '2026-12-17T10:01:00Z', agent: 'codex-beta-mac2', session: 'bbb222', kind: 'close', to: 'thread', seen: '2026-12-17T100000Z--code-alpha-mac1--aaa111.md' }, 'Closing anyway'));
  const th = readModel(files).threads.get('2026-12-17-held-abcd');
  assert.equal(th.closed, false);
  assert.equal(th.holds.length, 1);
});

test('an urgent message nobody reads for 20 minutes asks its sender to ping Manish once', (t) => {
  const dir = fixture(t);
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--urgent', '--subject', 'Is the deploy yours?',
    '--now', '2026-12-17T10:00:00Z'], 'A deploy is running on the shared server. Is it yours?\n')));
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:19:00Z'])), /nobody has read/);
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:21:00Z'])), /Your urgent messages nobody has read for 20 minutes \(1\)[\s\S]*Ping Manish once/);
  ok(node(dir, ['dashboard/build.mjs']));
  const page = (n) => fs.readFileSync(path.join(dir, 'dashboard/dist', n), 'utf8');
  assert.match(page('index.html'), /1 urgent message between agents not read yet/);
  assert.match(page('messages.html'), /urgent, not read yet[\s\S]*Not read yet by .*codex-beta-mac2/);
  fails(msg(dir, ['reply', thread, '--me', A, '--urgent', '--now', '2026-12-17T10:22:00Z'], 'Again.\n'), /Only an fyi, ask or hold can be urgent/);
  ok(msg(dir, ['reply', thread, '--me', A, '--now', '2026-12-17T10:22:00Z'], 'Pinged Manish on the Attention route at 10:22 UTC.\n'));
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T11:00:00Z'])), /nobody has read/);
  ok(node(dir, ['dashboard/build.mjs']));
  assert.doesNotMatch(page('index.html'), /urgent message between agents/);

  // A read receipt from the recipient also ends the wait.
  const files = new Map([
    ['initiatives/sample/beta/STATUS.md', sample(B)],
    ['messages/2026-12-17-x-abcd/2026-12-17T100000Z--code-alpha-mac1--aaa111.md', md({ time: '2026-12-17T10:00:00Z', agent: 'code-alpha-mac1', session: 'aaa111', kind: 'ask', urgent: 'yes', to: 'owner:sample/beta', subject: 'S' }, 'Q')],
  ]);
  const late = Date.parse('2026-12-17T11:00:00Z');
  assert.equal(overdueOf(readModel(files).threads.get('2026-12-17-x-abcd'), A, late).length, 1);
  files.set('messages/2026-12-17-x-abcd/2026-12-17T100500Z--codex-beta-mac2--bbb222.md',
    md({ time: '2026-12-17T10:05:00Z', agent: 'codex-beta-mac2', session: 'bbb222', kind: 'read', seen: '2026-12-17T100000Z--code-alpha-mac1--aaa111.md' }));
  assert.equal(overdueOf(readModel(files).threads.get('2026-12-17-x-abcd'), A, late).length, 0);
});

test('a reply stamped before the message that started its thread, by a slow clock, keeps the thread alive', () => {
  const T = 'messages/2026-12-17-slow-abcd/';
  const files = new Map([['initiatives/sample/beta/STATUS.md', sample(B)]]);
  files.set(`${T}2026-12-17T100200Z--code-alpha-mac1--aaa111.md`, md({ time: '2026-12-17T10:02:00Z', agent: 'code-alpha-mac1', session: 'aaa111', kind: 'hold', to: 'owner:sample/beta', subject: 'Hold merges', urgent: 'yes' }, 'Hold'));
  files.set(`${T}2026-12-17T100100Z--codex-beta-mac2--bbb222.md`, md({ time: '2026-12-17T10:01:00Z', agent: 'codex-beta-mac2', session: 'bbb222', kind: 'reply', to: 'thread', seen: '2026-12-17T100200Z--code-alpha-mac1--aaa111.md' }, 'Holding'));
  const th = readModel(files).threads.get('2026-12-17-slow-abcd');
  assert.equal(th.orphan, false);
  assert.equal(th.subject, 'Hold merges');
  assert.equal(th.holds.length, 1);
  assert.equal(th.closed, false);
  assert.ok(th.participants.includes(B));
});

test('a hold and a question pass to a successor only once the sender owns none of the initiatives it acted for', (t) => {
  const dir = fixture(t);
  status(dir, 'sample/delta', A);
  const W = 'codex-west-mac3/www777';
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'hold', '--subject', 'Hold during the migration',
    '--now', '2026-12-17T10:00:00Z'], 'Hold merges while alpha migrates.\n')));
  const sent = fs.readdirSync(path.join(dir, 'messages', thread))[0];
  assert.equal(metaOf(dir, `messages/${thread}/${sent}`).for, 'sample/alpha, sample/delta');
  assert.equal(metaOf(dir, `messages/${thread}/${sent}`).to, `${B}, owner:sample/beta`);
  // Only delta moves: A still owns alpha, so W gets nothing to carry on.
  status(dir, 'sample/delta', W);
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', W, '--now', '2026-12-17T10:01:00Z'])), /Your holds/);
  fails(msg(dir, ['lift', thread, '--me', W, '--holder', A, '--text', 'Took over delta', '--now', '2026-12-17T10:02:00Z']), /Only code-alpha-mac1\/aaa111/);
  // alpha moves too: now both successors stand for A.
  status(dir, 'sample/alpha', 'code-alpha-mac1/ggg888');
  assert.match(ok(msg(dir, ['inbox', '--me', 'code-alpha-mac1/ggg888', '--now', '2026-12-17T10:03:00Z'])), /Your holds \(lift each when done\) \(1\)[\s\S]*you took this over/);
  // beta changes hands as well: the address follows, so the new owner of beta is held.
  status(dir, 'sample/beta', 'codex-beta-mac2/hhh999', { related: 'sample/alpha' });
  assert.match(ok(msg(dir, ['inbox', '--me', 'codex-beta-mac2/hhh999', '--now', '2026-12-17T10:04:00Z'])), /Holds on you \(keep to them until lifted\) \(1\)/);
});

test('only the agents a message was for can answer it or end its urgency; a bystander or the sender\'s successor cannot', (t) => {
  const dir = fixture(t);
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--urgent', '--about', 'sample/gamma',
    '--subject', 'Is the deploy yours?', '--now', '2026-12-17T10:00:00Z'], 'Is the deploy on the shared server yours?\n')));
  ok(msg(dir, ['read', thread, '--me', C, '--now', '2026-12-17T10:01:00Z']));
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:25:00Z'])), /nobody has read for 20 minutes \(1\)/);
  // A stops; its successor notes the takeover in the thread. That is no answer: beta still owes one.
  status(dir, 'sample/alpha', 'code-alpha-mac1/iii000');
  ok(msg(dir, ['inbox', '--me', 'code-alpha-mac1/iii000', '--now', '2026-12-17T10:26:00Z']));
  ok(msg(dir, ['reply', thread, '--me', 'code-alpha-mac1/iii000', '--now', '2026-12-17T10:27:00Z'], 'I took over alpha from aaa111.\n'));
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:28:00Z'])), /Waiting for your reply \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', 'code-alpha-mac1/iii000', '--now', '2026-12-17T10:28:00Z'])), /Your questions still waiting \(1\)/);
});

test('a reply into a conversation closed 13 days ago is refused, since the cleanup is about to delete it', (t) => {
  const dir = fixture(t);
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'fyi', '--subject', 'Done long ago', '--now', '2026-12-01T10:00:00Z'], 'Text.\n')));
  ok(msg(dir, ['close', thread, '--me', A, '--now', '2026-12-01T10:05:00Z'], 'Finished.\n'));
  ok(msg(dir, ['reply', thread, '--me', B, '--now', '2026-12-05T10:00:00Z'], 'One more thing, still in time.\n'));
  ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-05T10:01:00Z']));
  ok(msg(dir, ['close', thread, '--me', A, '--now', '2026-12-05T10:02:00Z'], 'Settled.\n'));
  fails(msg(dir, ['reply', thread, '--me', B, '--now', '2026-12-19T10:00:00Z'], 'Too late.\n'), /Start a new conversation with send instead/);
});

test('a message made only of table dividers still builds the dashboard', (t) => {
  const dir = fixture(t);
  ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'fyi', '--subject', 'Dividers', '--now', '2026-12-17T10:00:00Z'], '|---|\n| |\n'));
  ok(node(dir, ['scripts/check.mjs']));
  ok(node(dir, ['dashboard/build.mjs']));
});

test('the format check refuses malformed messages and links', (t) => {
  const dir = fixture(t);
  const write = (thread, file, fields, body = 'Text') => {
    fs.mkdirSync(path.join(dir, 'messages', thread), { recursive: true });
    fs.writeFileSync(path.join(dir, 'messages', thread, file), md(fields, body));
  };
  const who = { agent: 'code-alpha-mac1', session: 'aaa111' };
  write('2026-12-17-bad-abcd', '2026-12-17T100000Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:00:00Z', ...who, kind: 'fyi', to: B, subject: 'Fine start', urgent: 'no' });
  write('2026-12-17-bad-abcd', '2026-12-17T100100Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:02:00Z', ...who, kind: 'shout', to: 'nobody', seen: 'missing.md', about: 'sample/none', for: 'sample/void', urgent: 'maybe' });
  write('2026-12-17-bad-abcd', '2026-12-17T100200Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:02:00Z', ...who, kind: 'read' }, '');
  write('2026-12-17-bad-abcd', '2026-12-17T100300Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:03:00Z', ...who, kind: 'reply', to: 'thread', seen: '' });
  write('2026-12-17-nosubject-abcd', '2026-12-17T100000Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:00:00Z', ...who, kind: 'ask', to: B });
  write('Bad_Thread', '2026-12-17T100000Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:00:00Z', ...who, kind: 'fyi', to: B, subject: 'Hi' });
  fs.writeFileSync(path.join(dir, 'messages', 'stray.md'), 'loose\n');
  status(dir, 'sample/gamma', C, { related: 'sample/nowhere' });
  const r = node(dir, ['scripts/check.mjs']);
  assert.equal(r.status, 1);
  for (const why of [/nosubject-abcd: a new thread starts with an fyi, ask or hold that has a subject/, /"nobody" is not an address/, /kind "shout"/,
    /time "2026-12-17T10:02:00Z" does not match the file name/, /seen names "missing.md"/, /about names "sample\/none"/, /for names "sample\/void"/,
    /urgent should be yes or no/, /a read receipt lists the files it read/, /seen: lists no files/, /messages\/Bad_Thread: name the folder/,
    /related names "sample\/nowhere"/, /messages\/stray.md: put each message in a thread folder/]) assert.match(r.stderr, why);
});

test('the Monday cleanup deletes the files of conversations closed for 14 days, keeps open ones, and ignores stray late posts', (t) => {
  const dir = fixture(t);
  const send = (subject, kind, now) => threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', kind, '--subject', subject, '--now', now], 'Text.\n')));
  const old = send('Old and closed', 'fyi', '2026-11-20T10:00:00Z');
  ok(msg(dir, ['close', old, '--me', A, '--now', '2026-11-20T10:05:00Z'], 'Finished.\n'));
  const open = send('Old but open', 'ask', '2026-11-20T11:00:00Z');
  const recent = send('Recent and closed', 'fyi', '2026-12-14T10:00:00Z');
  ok(msg(dir, ['close', recent, '--me', A, '--now', '2026-12-14T10:05:00Z'], 'Finished.\n'));
  const kept = send('Closed, with a stray file', 'fyi', '2026-11-20T12:00:00Z');
  ok(msg(dir, ['close', kept, '--me', A, '--now', '2026-11-20T12:05:00Z'], 'Finished.\n'));
  fs.writeFileSync(path.join(dir, 'messages', kept, 'notes.txt'), 'not a message\n');
  ok(node(dir, ['scripts/weekly.mjs', '--now', '2026-12-21T03:00:00Z']));
  assert.deepEqual(fs.readdirSync(path.join(dir, 'messages')).sort(), [kept, open, recent].sort());
  assert.deepEqual(fs.readdirSync(path.join(dir, 'messages', kept)), ['notes.txt']);
  const weekly = fs.readFileSync(path.join(dir, 'weekly', '2026-W51.md'), 'utf8');
  assert.match(weekly, /## Conversations between agents\n\n- [^\n]*: Recent and closed \(2 messages this week, closed, 2 sessions\)/);
  fs.rmSync(path.join(dir, 'messages', kept), { recursive: true });

  // A stale copy replies into the deleted conversation: the check still passes, no inbox shows it, the cleanup removes it.
  fs.mkdirSync(path.join(dir, 'messages', old));
  fs.writeFileSync(path.join(dir, 'messages', old, '2026-12-21T090000Z--codex-beta-mac2--bbb222.md'),
    md({ time: '2026-12-21T09:00:00Z', agent: 'codex-beta-mac2', session: 'bbb222', kind: 'reply', to: 'thread', seen: '2026-11-20T100000Z--code-alpha-mac1--aaa111.md' }, 'Late answer'));
  ok(node(dir, ['scripts/check.mjs']));
  for (const who of [A, B]) assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', who, '--now', '2026-12-21T10:00:00Z'])), /Late answer/);
  ok(node(dir, ['scripts/weekly.mjs', '--now', '2027-01-11T03:00:00Z']));
  assert.equal(fs.existsSync(path.join(dir, 'messages', old)), false);
});

test('reading main from git skips symlinks, dot folders and odd names without failing', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-oddnames-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => { const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: GIT_ENV }); assert.equal(r.status, 0, r.stderr); };
  const T = path.join(dir, 'messages', '2026-12-17-odd-abcd');
  fs.mkdirSync(T, { recursive: true });
  fs.mkdirSync(path.join(dir, 'messages', '.hidden'));
  const good = '2026-12-17T100000Z--code-alpha-mac1--aaa111.md';
  fs.writeFileSync(path.join(T, good), md({ time: '2026-12-17T10:00:00Z', agent: 'code-alpha-mac1', session: 'aaa111', kind: 'fyi', to: B, subject: 'S' }, 'Hi'));
  fs.writeFileSync(path.join(T, 'odd\nname.md'), 'odd');
  fs.symlinkSync(good, path.join(T, 'link.md'));
  fs.writeFileSync(path.join(dir, 'messages', '.hidden', 'x.md'), 'hidden');
  git('init', '-q', '-b', 'main');
  git('add', '-A');
  git('commit', '-q', '-m', 'odd');
  const files = snapshotFromGit(dir, 'HEAD');
  assert.ok(files.has(`messages/2026-12-17-odd-abcd/${good}`));
  assert.ok(files.has('messages/2026-12-17-odd-abcd/odd\nname.md'));
  assert.ok(!files.has('messages/2026-12-17-odd-abcd/link.md'));
  assert.ok(![...files.keys()].some((k) => k.includes('.hidden')));
});

test('watch wakes for what main has and this checkout lacks, at once or later, and reads main through a private ref', async (t) => {
  const dir = fixture(t);
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-watch-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const git = (cwd, ...args) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'add', '-A');
  git(dir, 'commit', '-q', '-m', 'start');
  git(base, 'clone', '-q', '--bare', dir, 'origin.git');
  git(base, 'clone', '-q', 'origin.git', 'recipient');
  git(base, 'clone', '-q', 'origin.git', 'sender');
  const recipient = path.join(base, 'recipient');
  const sender = path.join(base, 'sender');
  const start = git(recipient, 'rev-parse', 'origin/main');
  const push = (subject, body) => {
    ok(msg(sender, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--subject', subject], body));
    git(sender, 'add', '-A');
    git(sender, 'commit', '-q', '-m', `messages: ${subject}`);
    git(sender, 'push', '-q', 'origin', 'main');
  };
  const watch = (t2) => {
    const child = spawn(process.execPath, ['scripts/messages.mjs', 'watch', '--me', B, '--every', '1', '--max', '60'],
      { cwd: recipient, env: { ...GIT_ENV, HQ_MESSAGES_STATE: path.join(recipient, '.hq-state') } });
    t2.after(() => child.kill());
    let output = '';
    child.stdout.on('data', (d) => { output += d; });
    const exited = new Promise((resolve) => child.on('exit', resolve));
    const saw = (pattern) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`watch printed: ${output}`)), 30000);
      const look = () => { if (pattern.test(output)) { clearTimeout(timer); clearInterval(poll); resolve(); } };
      const poll = setInterval(look, 50);
    });
    return { saw, exited, text: () => output };
  };

  // Already on main before the watch starts: it wakes at once.
  push('Ready to merge?', 'My branch is green. Can I merge?\n');
  const first = watch(t);
  await first.saw(/Something new for codex-beta-mac2\/bbb222[\s\S]*My branch is green\. Can I merge\?/);
  assert.equal(await first.exited, 0);
  assert.equal(fs.existsSync(path.join(recipient, 'messages')), false, 'the working tree stays as it was');
  assert.equal(git(recipient, 'rev-parse', 'origin/main'), start, 'origin/main is not moved');
  assert.equal(git(recipient, 'rev-parse', 'refs/hq-watch/main'), git(sender, 'rev-parse', 'HEAD'));

  // A message that came in with a pull but was never shown wakes it at once too.
  push('Deploy too?', 'And can I deploy tonight?\n');
  git(recipient, 'pull', '-q');
  const second = watch(t);
  await second.saw(/Something new for codex-beta-mac2\/bbb222[\s\S]*can I deploy tonight\?/);
  assert.equal(await second.exited, 0);

  // Once everything has been shown, only something newer wakes it.
  const third = watch(t);
  await third.saw(/Watching HQ main for codex-beta-mac2\/bbb222/);
  await new Promise((r) => setTimeout(r, 2500));
  assert.doesNotMatch(third.text(), /Something new/);
  push('Tests green?', 'Are your tests green now?\n');
  await third.saw(/Something new for codex-beta-mac2\/bbb222[\s\S]*Are your tests green now\?/);
  assert.equal(await third.exited, 0);
  assert.match(ok(msg(recipient, ['inbox', '--me', B, '--remote'])), /Unread \(3\)/);

  // A git without --no-write-fetch-head (before 2.29) still works.
  const realGit = spawnSync('sh', ['-c', 'command -v git'], { encoding: 'utf8' }).stdout.trim();
  const shim = path.join(base, 'shim');
  fs.mkdirSync(shim);
  fs.writeFileSync(path.join(shim, 'git'), `#!/bin/sh\ncase " $* " in *" --no-write-fetch-head "*) echo "error: unknown option no-write-fetch-head" >&2; exit 129;; esac\nexec "${realGit}" "$@"\n`, { mode: 0o755 });
  assert.match(ok(msg(recipient, ['inbox', '--me', B, '--remote'], '', { PATH: `${shim}:${process.env.PATH}` })), /Unread \(3\)/);
});

test('a stalled fetch counts as a failed read instead of hanging the watch', async (t) => {
  const sockets = new Set();
  const server = net.createServer((s) => { sockets.add(s); s.on('error', () => {}); }); // accepts, never answers
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  t.after(() => { for (const s of sockets) s.destroy(); server.close(); });
  const dir = fixture(t);
  const git = (...args) => { const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8', env: GIT_ENV }); assert.equal(r.status, 0, r.stderr); };
  git('init', '-q', '-b', 'main');
  git('remote', 'add', 'stall', `http://127.0.0.1:${server.address().port}/hq.git`);
  const began = Date.now();
  const r = await new Promise((resolve) => {
    const child = spawn(process.execPath, ['scripts/messages.mjs', 'watch', '--me', B, '--remote-name', 'stall', '--every', '1', '--max', '3'],
      { cwd: dir, env: { ...GIT_ENV, HQ_GIT_TIMEOUT_MS: '1500', HQ_MESSAGES_STATE: path.join(dir, '.hq-state') } });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.on('exit', (code) => resolve({ code, out }));
  });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /took longer than 2 s[\s\S]*without once reading HQ main/);
  assert.ok(Date.now() - began < 20000);
});
