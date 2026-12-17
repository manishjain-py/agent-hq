import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { record } from '../scripts/conversation.mjs';
import { parseFrontMatter, fileTime } from '../scripts/lib.mjs';

const args = ['sample-project', 'codex-unknown-cloud', 'abc123', 'start'];
const folder = 'initiatives/sample-project/conversations';

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'conversation-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('CLI reads stdin, produces a checkable entry and never changes the original status', t => {
  const dir = fixture(t);
  fs.mkdirSync(path.join(dir, 'scripts'));
  for (const name of ['conversation.mjs', 'lib.mjs', 'check.mjs', 'messages.mjs']) {
    fs.copyFileSync(new URL('../scripts/' + name, import.meta.url), path.join(dir, 'scripts', name));
  }
  const result = spawnSync(process.execPath, ['scripts/conversation.mjs', ...args], {
    cwd: dir, input: 'A short question\r\nExtra detail\r\n', encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  const file = result.stdout.trim();
  const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(dir, file), 'utf8'));
  assert.equal(meta.time, fileTime(path.basename(file)));
  assert.equal(meta.summary, 'A short question');
  assert.equal(body.trim(), 'Extra detail');
  const status = path.join(dir, folder, 'STATUS.md');
  const first = fs.readFileSync(status, 'utf8');
  assert.equal(parseFrontMatter(first).meta.state, 'paused');
  assert.equal(parseFrontMatter(first).meta.owner_session, 'abc123');
  record(dir, [args[0], args[1], 'def456', 'stop'], 'Answer complete');
  assert.equal(fs.readFileSync(status, 'utf8'), first);
  const check = spawnSync(process.execPath, ['scripts/check.mjs'], { cwd: dir, encoding: 'utf8' });
  assert.equal(check.status, 0, check.stderr);
});

test('same-second entries are exclusive per session', t => {
  const dir = fixture(t);
  const now = new Date();
  const file = record(dir, args, 'Original', now);
  assert.throws(() => record(dir, args, 'Replacement', now), /already exists/);
  assert.equal(parseFrontMatter(fs.readFileSync(path.join(dir, file), 'utf8')).meta.summary, 'Original');
  assert.notEqual(record(dir, [args[0], args[1], 'def456', 'note'], 'Other', now), file);
});

test('invalid arguments or lossy summaries leave no files', t => {
  const dir = fixture(t);
  for (const [index, bad] of [[0, '../demo'], [0, 'demo/a'], [1, 'one'], [2, 'Ab1234'], [2, 'abc'], [3, 'takeover']]) {
    const changed = [...args];
    changed[index] = bad;
    assert.throws(() => record(dir, changed, 'Summary'));
  }
  for (const text of ['\nbody', 'summary # hidden', 'test\rsummary: other']) {
    assert.throws(() => record(dir, args, text));
  }
  assert.deepEqual(fs.readdirSync(dir), []);
});

test('refuses symlinks in the directory chain and at the status file', t => {
  const dir = fixture(t);
  const outside = fixture(t);
  fs.symlinkSync(outside, path.join(dir, 'initiatives'));
  assert.throws(() => record(dir, args, 'Question'));
  assert.deepEqual(fs.readdirSync(outside), []);
  fs.unlinkSync(path.join(dir, 'initiatives'));
  fs.mkdirSync(path.join(dir, folder), { recursive: true });
  fs.symlinkSync(path.join(outside, 'STATUS.md'), path.join(dir, folder, 'STATUS.md'));
  assert.throws(() => record(dir, args, 'Question'));
  assert.deepEqual(fs.readdirSync(outside), []);
});

test('each onboarded repo and its project spelling write to the same log', t => {
  const dir = fixture(t);
  const guide = fs.readFileSync(new URL('../ONBOARDING.md', import.meta.url), 'utf8');
  const rows = [...guide.matchAll(/^\| ([a-z][a-z0-9-]*) \| ([a-z][a-z0-9-]*) \|/gm)];
  assert.ok(rows.length >= 11);
  for (const [, repo, project] of rows) {
    const fromRepo = record(dir, [repo, args[1], 'abc123', 'start'], 'First');
    const fromProject = record(dir, [project, args[1], 'def456', 'start'], 'Second');
    assert.equal(path.dirname(fromRepo), path.join('initiatives', project, 'conversations', 'diary'));
    assert.equal(path.dirname(fromRepo), path.dirname(fromProject));
  }
});
