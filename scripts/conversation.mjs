// Local files only. Review the public text and run scripts/check.mjs before committing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontMatter, projectName } from './lib.mjs';

const script = fileURLToPath(import.meta.url);
const usage = 'Usage: node scripts/conversation.mjs <project> <tool-account-machine> <session> <start|step|stop|note|decision|handoff>\nSupply a public summary line and optional public detail on stdin.';

// Check each level separately so a symlink in a checkout cannot redirect the write.
function directory(parent, name) {
  const dir = path.join(parent, name);
  try { fs.mkdirSync(dir); }
  catch (e) { if (e.code !== 'EEXIST') throw e; }
  if (!fs.lstatSync(dir).isDirectory()) throw new Error('Expected a directory, not a link or file.');
  return dir;
}

export function record(root, args, input, now = new Date()) {
  const [repo, agent, session, kind] = args;
  const project = projectName(repo || '');
  if (args.length !== 4 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(project) ||
      !/^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+$/.test(agent) || !/^[a-z0-9]{6}$/.test(session) ||
      !['start', 'step', 'stop', 'note', 'decision', 'handoff'].includes(kind)) throw new Error(usage);

  const text = input.replaceAll('\r\n', '\n');
  const [line, ...lines] = text.split('\n');
  const summary = line.trim();
  if (!summary || /[\x00-\x08\x0b-\x1f\x7f]/.test(text)) throw new Error(usage);
  const time = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const entry = `---
time: ${time}
agent: ${agent}
session: ${session}
kind: ${kind}
summary: ${summary}
---
${lines.join('\n').trim()}
`;
  if (parseFrontMatter(entry).meta.summary !== summary) {
    throw new Error('Use a plain summary without a trailing hash comment or enclosing quotes.');
  }

  const dir = ['initiatives', project, 'conversations'].reduce(directory, root);
  const diary = directory(dir, 'diary');
  const status = path.join(dir, 'STATUS.md');
  try {
    fs.writeFileSync(status, `---
title: ${project} conversations
goal: Keep short discussions easy to find
state: paused
owner: ${agent}
owner_session: ${session}
repos: none
last_commit: none
pr: none
started: ${time.slice(0, 10)}
updated: ${time}
next: See the diary for each session’s outcome.
---

# Project conversations

This is a shared log. The owner identifies its creator. Each session records its own diary entries.
Move sustained work into a separate initiative.
`, { flag: 'wx' });
  } catch (e) {
    if (e.code !== 'EEXIST' || !fs.lstatSync(status).isFile()) throw e;
    const { meta } = parseFrontMatter(fs.readFileSync(status, 'utf8'));
    if (meta.state !== 'paused') throw new Error('Existing conversations log is not paused. Check it before retrying.');
  }
  const file = path.join(diary, `${time.replaceAll(':', '')}--${agent}--${session}.md`);
  try { fs.writeFileSync(file, entry, { flag: 'wx' }); }
  catch (e) {
    if (e.code !== 'EEXIST') throw e;
    throw new Error('Entry already exists for this second. Check the diary and retry a new event in the next second.');
  }
  return path.relative(root, file);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === script) {
  try {
    if (process.stdin.isTTY) throw new Error(usage);
    console.log(record(path.resolve(path.dirname(script), '..'), process.argv.slice(2), fs.readFileSync(0, 'utf8')));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
