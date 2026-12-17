// Run with node --test tests/session.test.mjs. Build a temporary site from fictional records.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { ROOT } from '../scripts/lib.mjs';

const agent = 'codex-unknown-unknown';
const time = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
const stamp = time.replaceAll(':', '');

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(ROOT, 'tests', 'session-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const f of ['scripts/check.mjs', 'scripts/lib.mjs', 'scripts/messages.mjs', 'dashboard/build.mjs', 'dashboard/style.css']) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  }
  function record(file, fields) {
    const dest = path.join(dir, 'initiatives/sample', file);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, ['---', ...Object.entries(fields).map(([k,v]) => `${k}: ${v}`), '---', ''].join('\n'));
  }
  const status = (topic, session = '', state = 'active') => record(`${topic}/STATUS.md`, {
    title: topic, goal: 'Check the sample', state, owner: agent, owner_session: session, updated: time,
  });
  const note = (topic, session, fileSession = session) => record(`${topic}/diary/${stamp}--${agent}--${fileSession}.md`, {
    time, agent, session, kind: 'note', summary: 'Reviewed the sample',
  });
  const run = (script) => spawnSync(process.execPath, [script], { cwd: dir, encoding: 'utf8' });
  const page = (name) => fs.readFileSync(path.join(dir, 'dashboard/dist', name + '.html'), 'utf8');
  return { status, note, run, page, record, dir };
}

test('same tag, different sessions, shared notes and an older closed initiative', (t) => {
  const { status, note, run, page, record } = fixture(t);
  status('first', 'abc123');
  status('second', 'def456');
  status('conversations', '', 'paused');
  status('old', '', 'done');
  note('first', 'abc123');
  note('second', 'def456');
  note('conversations', 'ghi789');
  note('conversations', 'xyz234');
  record(`first/questions/${stamp}--${agent}--abc123.md`, {
    question: 'Keep the sample?', status: 'open', asked: time, agent, session: 'abc123', where: 'Sample chat',
  });
  for (const script of ['scripts/check.mjs', 'dashboard/build.mjs']) {
    const result = run(script);
    assert.equal(result.status, 0, result.stderr);
  }
  const rows = page('agents').split('</tr>').filter((row) => row.includes(agent));
  assert.equal(rows.length, 4);
  assert.match(rows[0], /session abc123.*sample\/first/);
  assert.doesNotMatch(rows[0], /sample\/second/);
  assert.match(rows[1], /session def456.*sample\/second/);
  assert.match(rows[2], /session ghi789.*nothing.*sample\/conversations/);
  assert.match(rows[3], /session xyz234.*nothing.*sample\/conversations/);
  assert.match(page('index'), /<b>0<\/b> paused/);
  assert.match(page('index'), /Project conversations/);
  for (const name of ['index', 'week', 'input', 'i/sample--first']) assert.match(page(name), /session abc123/);
  assert.match(page('i/sample--conversations'), /Shared conversation log/);
  assert.match(page('i/sample--old'), /session unrecorded/);
});

test('check rejects missing or malformed owner sessions and mismatched diary names', (t) => {
  const { status, note, run } = fixture(t);
  status('missing');
  status('malformed', 'Xyz', 'blocked');
  status('wrongfile', 'abc123');
  note('wrongfile', 'abc123', 'def456');
  note('wrongfile', 'short');
  const result = run('scripts/check.mjs');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /missing\/STATUS.md: owner_session/);
  assert.match(result.stderr, /malformed\/STATUS.md: owner_session/);
  assert.match(result.stderr, /def456.md: agent or session does not match/);
  assert.match(result.stderr, /short.md: session should contain six/);
});

test('weekly history and a takeover keep the previous session distinct', (t) => {
  const { status, note, run, page, record, dir } = fixture(t);
  fs.copyFileSync(path.join(ROOT, 'scripts/weekly.mjs'), path.join(dir, 'scripts/weekly.mjs'));
  status('handoff', 'aaa111');
  note('handoff', 'aaa111');
  note('handoff', 'bbb222');
  assert.equal(run('dashboard/build.mjs').status, 0);
  assert.match(page('agents').split('</tr>').find(row => row.includes('session aaa111')), /sample\/handoff/);
  assert.match(page('agents').split('</tr>').find(row => row.includes('session bbb222')), /nothing/);
  // Simulate an explicit transfer. Both sessions used the same unidentified subscription.
  status('handoff', 'bbb222');
  record('handoff/diary/' + stamp + '--' + agent + '--bbb222.md', {
    time, agent, session: 'bbb222', kind: 'takeover', summary: 'Took over with permission from Manish',
  });
  assert.equal(run('scripts/check.mjs').status, 0);
  assert.equal(run('dashboard/build.mjs').status, 0);
  const rows = page('agents').split('</tr>');
  assert.match(rows.find(row => row.includes('session bbb222')), /sample\/handoff/);
  assert.match(rows.find(row => row.includes('session aaa111')), /nothing/);
  const nextWeek = new Date(Date.parse(time) + 7 * 86400000).toISOString();
  const result = spawnSync(process.execPath, ['scripts/weekly.mjs', '--now', nextWeek], {cwd: dir, encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
  const weekly = path.join(dir, 'weekly');
  const summary = fs.readFileSync(path.join(weekly, fs.readdirSync(weekly)[0]), 'utf8').split('## By agent')[1];
  for (const id of ['aaa111', 'bbb222']) assert.ok(summary.includes(agent + ' / session ' + id));
});

test('checks reject bot credentials in public notes without echoing them', t => {
  const { record, run } = fixture(t);
  const secret = '123456789' + ':' + 'x'.repeat(35);
  record('demo/STATUS.md', {title:'demo', goal:'demo', state:'paused', owner:agent, updated: time, next:secret});
  const result = run('scripts/check.mjs');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /looks like a secret/);
  assert.ok(!result.stderr.includes(secret));
});
