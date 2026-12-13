import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from '../scripts/lib.mjs';

test('local check refuses missing curl, syntax errors and CRLF without executing sender', { skip: process.platform === 'win32' }, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-local-'));
  t.after(() => fs.rmSync(dir, {recursive:true,force:true}));
  const sender = path.join(dir, 'sender.sh');
  const script = path.join(ROOT, 'scripts/check-sender.sh');
  const run = (text, env = {PATH:process.env.PATH}) => {
    fs.writeFileSync(sender, text);
    return spawnSync('/bin/bash', [script, sender], {cwd:dir, env, encoding:'utf8'});
  };
  const valid = 'echo never > executed\n';
  assert.equal(run(valid).status, 0);
  fs.symlinkSync('/bin/bash', path.join(dir, 'bash'));
  assert.match(run(valid, {PATH:dir}).stderr, /missing curl/);
  assert.equal(run('if true\n').status, 1);
  assert.equal(run('echo hi\r\n').status, 1);
  assert.equal(fs.existsSync(path.join(dir, 'executed')), false);
});
