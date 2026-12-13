import assert from 'node:assert/strict';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from '../scripts/lib.mjs';

test('proxy mode uses curl without secrets in arguments and never follows redirects', {skip: process.platform === 'win32'}, t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-mock-'));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  // The test double checks exactly what the CLI supplies to curl. No network access.
  fs.writeFileSync(path.join(dir, 'curl'), `#!/usr/bin/env node
const fs = require('fs');
const args = process.argv.slice(2);
if (args[0] !== '-q' || args.includes('-L') || args.includes('--location') ||
    args.join(' ').includes('offline') || args.join(' ').includes('Body') || !process.env.https_proxy) process.exit(1);
const [url, data] = fs.readFileSync(0, 'utf8').trim().split('\\n');
const method = JSON.parse(url.slice(6)).split('/').pop();
const body = JSON.parse(JSON.parse(data.slice(7)));
if (method === 'sendMessage' && body.text !== 'Body "test"\\nline two') process.exit(1);
fs.appendFileSync('calls', method+'\\n');
const reply = {
  getMe:{id:7,is_bot:true}, getChat:{id:body.chat_id,type:'private'},
  sendMessage:{chat:{id:body.chat_id},message_id:9}
}[method];
console.log(JSON.stringify({ok:true,result:reply}));
process.stdout.write(method==='sendMessage' ? process.env.CODE : '200');
`, { mode: 0o700 });
  for (const code of ['200', '302', '500']) {
    fs.writeFileSync(path.join(dir, 'calls'), '');
    const result = spawnSync(process.execPath, [path.join(ROOT, 'scripts/telegram.mjs'), 'routine'], {
      cwd: dir, input:'Body "test"\nline two', encoding:'utf8',
      env: {PATH: dir + path.delimiter + process.env.PATH, https_proxy:'http://localhost:1', CODE:code,
        TELEGRAM_BOT_TOKEN:'7:offline', TELEGRAM_ROUTINE_CHAT:'12', TELEGRAM_ATTENTION_CHAT:'34'},
    });
    assert.equal(fs.readFileSync(path.join(dir, 'calls'), 'utf8'), 'getMe\ngetChat\nsendMessage\n');
    assert.equal(result.status, code==='200' ? 0 : 1);
    assert.doesNotMatch(result.stderr+result.stdout, /offline|Body/);
  }
});
