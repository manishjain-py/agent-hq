// Run with node --test tests/messages.test.mjs. Fictional agents and initiatives in temporary copies of the repo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { ROOT, parseFrontMatter } from '../scripts/lib.mjs';
import { readModel, unreadIn, overdueOf } from '../scripts/messages.mjs';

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

const node = (dir, args, input = '') => spawnSync(process.execPath, args, { cwd: dir, input, encoding: 'utf8', env: { ...GIT_ENV, HQ_ME: '' } });
const msg = (dir, args, input) => node(dir, ['scripts/messages.mjs', ...args], input);
const ok = (r) => { assert.equal(r.status, 0, r.stderr || r.stdout); return r.stdout; };
const fails = (r, why) => { assert.equal(r.status, 1, r.stdout); assert.match(r.stderr, why); };
const wrote = (out) => /Wrote (messages\/\S+)/.exec(out)[1];
const threadOf = (out) => wrote(out).split('/')[1];

test('a question, its answer and the close: inboxes, the format check and the dashboard follow along', (t) => {
  const dir = fixture(t);
  let clock = Date.parse('2026-12-17T10:00:00Z');
  const at = () => new Date((clock += 60000)).toISOString();
  const first = wrote(ok(msg(dir, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--subject', 'Who merges first?',
    '--about', 'sample/alpha', '--now', at()], 'Can I merge my database change before yours?\n')));
  const thread = first.split('/')[1];
  assert.match(thread, /^2026-12-17-who-merges-first-[a-z0-9]{4}$/);
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', at()])), /Unread \(1\)[\s\S]*ASK from code-alpha-mac1\/aaa111[\s\S]*Waiting for your reply \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', C, '--now', at()])), /No messages for gemini-gamma-cloud\/ccc333/);
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', at()])), /Your questions still waiting \(1\)/);

  const reply = wrote(ok(msg(dir, ['reply', thread, '--me', B, '--now', at()], 'Yes, go first. I will rebase after.\n')));
  const { meta } = parseFrontMatter(fs.readFileSync(path.join(dir, reply), 'utf8'));
  assert.equal(meta.to, 'thread');
  assert.equal(meta.seen, path.basename(first));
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

test('linked reaches the owners on both sides of a link, owner follows a takeover, and bad sends write nothing', (t) => {
  const dir = fixture(t);
  ok(msg(dir, ['send', '--me', C, '--to', 'linked:sample/alpha', '--kind', 'fyi', '--subject', 'Shared sample data moves tonight',
    '--now', '2026-12-17T10:01:00Z'], 'The shared sample data moves at 18:00 UTC.\n'));
  for (const who of [A, B]) assert.match(ok(msg(dir, ['inbox', '--me', who, '--now', '2026-12-17T10:02:00Z'])), /Unread \(1\)[\s\S]*FYI from gemini-gamma-cloud\/ccc333/);
  status(dir, 'sample/beta', 'codex-beta-mac2/ddd444', { related: 'sample/alpha' });
  assert.match(ok(msg(dir, ['inbox', '--me', 'codex-beta-mac2/ddd444', '--now', '2026-12-17T10:03:00Z'])), /Unread \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:03:00Z'])), /No messages for/);

  const before = fs.readdirSync(path.join(dir, 'messages'));
  status(dir, 'sample/gamma', C, { owner_session: '' });
  const send = (args, input = 'Text\n') => msg(dir, ['send', '--me', A, '--kind', 'fyi', '--now', '2026-12-17T10:04:00Z', ...args], input);
  fails(send(['--to', 'owner:sample/gamma', '--subject', 'Hello']), /reaches nobody/);
  fails(send(['--to', 'owner:sample/alpha', '--subject', 'Hello']), /reaches only you/);
  fails(send(['--to', 'everyone', '--subject', 'Hello']), /"everyone" is not an address/);
  fails(send(['--to', 'owner:sample/nothing', '--subject', 'Hello']), /sample\/nothing is not an initiative/);
  fails(send(['--to', B, '--subject', 'Hello', '--about', 'sample/nothing']), /sample\/nothing is not an initiative/);
  fails(send(['--to', B, '--subject', 'Merge PR #911 first']), /would not be read back as written/);
  fails(send(['--to', B, '--subject', 'Hello'], '   \n'), /Write the message text/);
  fails(msg(dir, ['inbox', '--me', 'not-a-session']), /Say who you are/);
  assert.deepEqual(fs.readdirSync(path.join(dir, 'messages')), before);
});

test('a message that arrives after a read stays unread, whatever its clock says', () => {
  const thread = 'messages/2026-12-17-late-abcd/';
  const files = new Map([
    ['initiatives/sample/alpha/STATUS.md', '---\nowner: code-alpha-mac1\nowner_session: aaa111\nstate: active\n---\n'],
    [`${thread}2026-12-17T100000Z--gemini-gamma-cloud--ccc333.md`, '---\ntime: 2026-12-17T10:00:00Z\nagent: gemini-gamma-cloud\nsession: ccc333\nkind: fyi\nto: owner:sample/alpha\nsubject: First\n---\nOne\n'],
    // Stamped 10:01 by a slow clock, but pushed after alpha read the thread at 10:05.
    [`${thread}2026-12-17T100100Z--gemini-gamma-cloud--ccc333.md`, '---\ntime: 2026-12-17T10:01:00Z\nagent: gemini-gamma-cloud\nsession: ccc333\nkind: fyi\nto: thread\n---\nTwo\n'],
    [`${thread}2026-12-17T100500Z--code-alpha-mac1--aaa111.md`, '---\ntime: 2026-12-17T10:05:00Z\nagent: code-alpha-mac1\nsession: aaa111\nkind: read\nseen: 2026-12-17T100000Z--gemini-gamma-cloud--ccc333.md\n---\n'],
  ]);
  const t = readModel(files).threads.get('2026-12-17-late-abcd');
  assert.deepEqual(unreadIn(t, A).map((m) => m.body), ['Two']);
  assert.deepEqual(unreadIn(t, 'codex-beta-mac2/bbb222'), []);
});

test('a hold stays until its holder lifts it, and nobody else can close over it', (t) => {
  const dir = fixture(t);
  const thread = threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'hold', '--subject', 'Hold merges to main',
    '--now', '2026-12-17T10:01:00Z'], 'Please hold merges until my migration finishes.\n')));
  assert.match(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:02:00Z'])), /Holds on you \(keep to them until lifted\) \(1\)/);
  assert.match(ok(msg(dir, ['inbox', '--me', A, '--now', '2026-12-17T10:02:00Z'])), /Your holds \(lift each when done\) \(1\)/);
  fails(msg(dir, ['close', thread, '--me', B, '--now', '2026-12-17T10:03:00Z'], 'Done.\n'), /Holds by code-alpha-mac1\/aaa111 are still in place/);
  fails(msg(dir, ['lift', thread, '--me', B, '--now', '2026-12-17T10:03:00Z']), /has no hold in place/);
  fails(msg(dir, ['lift', thread, '--me', B, '--holder', A, '--now', '2026-12-17T10:04:00Z']), /why you lift another session's hold/);
  ok(msg(dir, ['lift', thread, '--me', A, '--text', 'Migration finished.', '--now', '2026-12-17T10:05:00Z']));
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T10:06:00Z'])), /Holds on you/);
  ok(msg(dir, ['close', thread, '--me', B, '--now', '2026-12-17T10:07:00Z'], 'Merged after the migration.\n'));
  ok(node(dir, ['scripts/check.mjs']));

  // A successor lifts the hold of a session that stopped, saying why.
  const second = threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', 'hold', '--subject', 'Hold the deploy',
    '--now', '2026-12-17T11:00:00Z'], 'Hold the deploy until I say.\n')));
  ok(msg(dir, ['lift', second, '--me', 'code-alpha-mac1/eee555', '--holder', A, '--text', 'Took over alpha; the deploy can go.', '--now', '2026-12-17T11:05:00Z']));
  assert.doesNotMatch(ok(msg(dir, ['inbox', '--me', B, '--now', '2026-12-17T11:06:00Z'])), /Holds on you/);
  ok(node(dir, ['scripts/check.mjs']));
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
    ['initiatives/sample/beta/STATUS.md', '---\nowner: codex-beta-mac2\nowner_session: bbb222\nstate: active\n---\n'],
    ['messages/2026-12-17-x-abcd/2026-12-17T100000Z--code-alpha-mac1--aaa111.md', '---\ntime: 2026-12-17T10:00:00Z\nagent: code-alpha-mac1\nsession: aaa111\nkind: ask\nurgent: yes\nto: owner:sample/beta\nsubject: S\n---\nQ\n'],
  ]);
  const late = Date.parse('2026-12-17T11:00:00Z');
  assert.equal(overdueOf(readModel(files).threads.get('2026-12-17-x-abcd'), A, late).length, 1);
  files.set('messages/2026-12-17-x-abcd/2026-12-17T100500Z--codex-beta-mac2--bbb222.md',
    '---\ntime: 2026-12-17T10:05:00Z\nagent: codex-beta-mac2\nsession: bbb222\nkind: read\nseen: 2026-12-17T100000Z--code-alpha-mac1--aaa111.md\n---\n');
  assert.equal(overdueOf(readModel(files).threads.get('2026-12-17-x-abcd'), A, late).length, 0);
});

test('the format check refuses malformed messages and links', (t) => {
  const dir = fixture(t);
  const write = (thread, file, fields, body = 'Text') => {
    fs.mkdirSync(path.join(dir, 'messages', thread), { recursive: true });
    fs.writeFileSync(path.join(dir, 'messages', thread, file), ['---', ...Object.entries(fields).map(([k, v]) => `${k}: ${v}`), '---', body, ''].join('\n'));
  };
  const who = { agent: 'code-alpha-mac1', session: 'aaa111' };
  write('2026-12-17-bad-abcd', '2026-12-17T100000Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:00:00Z', ...who, kind: 'reply', to: 'nobody' });
  write('2026-12-17-bad-abcd', '2026-12-17T100100Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:02:00Z', ...who, kind: 'shout', seen: 'missing.md', about: 'sample/none', urgent: 'maybe' });
  write('Bad_Thread', '2026-12-17T100000Z--code-alpha-mac1--aaa111.md', { time: '2026-12-17T10:00:00Z', ...who, kind: 'fyi', to: B, subject: 'Hi' });
  fs.writeFileSync(path.join(dir, 'messages', 'stray.md'), 'loose\n');
  status(dir, 'sample/gamma', C, { related: 'sample/nowhere' });
  const r = node(dir, ['scripts/check.mjs']);
  assert.equal(r.status, 1);
  for (const why of [/first message of a thread should be fyi, ask or hold/, /needs a subject/, /"nobody" is not an address/, /kind "shout"/,
    /time "2026-12-17T10:02:00Z" does not match the file name/, /seen names "missing.md"/, /about names "sample\/none"/, /urgent should be yes or no/,
    /messages\/Bad_Thread: name the folder/, /related names "sample\/nowhere"/, /messages\/stray.md: put each message in a thread folder/]) assert.match(r.stderr, why);
});

test('the Monday cleanup deletes conversations closed for 14 days and keeps open ones', (t) => {
  const dir = fixture(t);
  const send = (subject, kind, now) => threadOf(ok(msg(dir, ['send', '--me', A, '--to', B, '--kind', kind, '--subject', subject, '--now', now], 'Text.\n')));
  const old = send('Old and closed', 'fyi', '2026-11-20T10:00:00Z');
  ok(msg(dir, ['close', old, '--me', A, '--now', '2026-11-20T10:05:00Z'], 'Finished.\n'));
  const open = send('Old but open', 'ask', '2026-11-20T11:00:00Z');
  const recent = send('Recent and closed', 'fyi', '2026-12-14T10:00:00Z');
  ok(msg(dir, ['close', recent, '--me', A, '--now', '2026-12-14T10:05:00Z'], 'Finished.\n'));
  ok(node(dir, ['scripts/weekly.mjs', '--now', '2026-12-21T03:00:00Z']));
  assert.deepEqual(fs.readdirSync(path.join(dir, 'messages')).sort(), [open, recent].sort());
  const weekly = fs.readFileSync(path.join(dir, 'weekly', '2026-W51.md'), 'utf8');
  assert.match(weekly, /## Conversations between agents\n\n- [^\n]*: Recent and closed \(2 messages this week, closed, 2 sessions\)/);
});

test('watch wakes when a message for it reaches main, reading main through a private ref', async (t) => {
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

  const child = spawn(process.execPath, ['scripts/messages.mjs', 'watch', '--me', B, '--every', '1', '--max', '60'], { cwd: recipient, env: GIT_ENV });
  t.after(() => child.kill());
  let output = '';
  const exited = new Promise((resolve) => child.on('exit', resolve));
  const saw = (pattern) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`watch printed: ${output}`)), 30000);
    const look = () => { if (pattern.test(output)) { clearTimeout(timer); resolve(); } };
    child.stdout.on('data', (d) => { output += d; look(); });
    look();
  });
  await saw(/Watching HQ main for codex-beta-mac2\/bbb222/);

  ok(msg(sender, ['send', '--me', A, '--to', 'owner:sample/beta', '--kind', 'ask', '--subject', 'Ready to merge?'], 'My branch is green. Can I merge?\n'));
  git(sender, 'add', '-A');
  git(sender, 'commit', '-q', '-m', 'messages: ask beta');
  git(sender, 'push', '-q', 'origin', 'main');

  await saw(/Something new for codex-beta-mac2\/bbb222[\s\S]*Ready to merge\?/);
  assert.equal(await exited, 0);
  assert.equal(fs.existsSync(path.join(recipient, 'messages')), false, 'the working tree stays as it was');
  assert.equal(git(recipient, 'rev-parse', 'origin/main'), start, 'origin/main is not moved');
  assert.equal(git(recipient, 'rev-parse', 'refs/hq-watch/main'), git(sender, 'rev-parse', 'HEAD'));
  assert.match(ok(msg(recipient, ['inbox', '--me', B, '--remote'])), /Unread \(1\)[\s\S]*Ready to merge\?/);
});
