// Checks the repo's files against AGENTS.md. Run before pushing:  node scripts/check.mjs
// Exits 1 on errors (also run on every push by .github/workflows/check.yml).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readInitiatives, readMachines, fileTime, projectName } from './lib.mjs';
import { readModel, snapshotFromDisk, checkMessages, list, ID } from './messages.mjs';

const errors = [];
const STATES = ['active', 'paused', 'blocked', 'done'];
const KINDS = ['start', 'step', 'decision', 'question', 'handoff', 'takeover', 'stop', 'note'];
const TAG = /^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+$/;
const SESSION = /^[a-z0-9]{6}$/;
const NAME = /^\d{4}-\d{2}-\d{2}T\d{6}Z--[a-z0-9]+-[a-z0-9]+-[a-z0-9]+--[a-z0-9]+\.md$/;
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const SECRETISH = /(\b\d{6,}:[A-Za-z0-9_-]{30,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{20,}|ghp_[A-Za-z0-9]{30,}|github_pat_|xox[bap]-|-----BEGIN [A-Z ]*PRIVATE KEY|postgres(ql)?:\/\/[^\s]*:[^\s]*@|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/;
const ALLOWED_EMAILS = /noreply@anthropic\.com|users\.noreply\.github\.com/;

function checkEvent(event) {
  const f = path.basename(event.file);
  if (!NAME.test(f)) errors.push(`${event.file}: name should be <YYYY-MM-DDTHHMMSSZ>--<tag>--<session>.md`);
  if (!TAG.test(event.agent || '')) errors.push(`${event.file}: agent "${event.agent || ''}" is not a tag`);
  if (!SESSION.test(event.session || '')) errors.push(`${event.file}: session should contain six lower-case letters or digits`);
  if (!f.endsWith(`--${event.agent}--${event.session}.md`)) errors.push(`${event.file}: agent or session does not match the file name`);
}

for (const i of readInitiatives()) {
  if (!i.archived && i.project !== projectName(i.project)) {
    errors.push(`${i.dir}: use project ${projectName(i.project)} to keep the history together`);
  }
  const where = i.dir + '/STATUS.md';
  for (const w of i.warnings) errors.push(`${i.dir}: ${w}`);
  if (i.state && !STATES.includes(i.state)) errors.push(`${where}: state "${i.state}" is not one of ${STATES.join(', ')}`);
  if (i.owner && !TAG.test(i.owner)) errors.push(`${where}: owner "${i.owner}" is not a tool-account-machine tag`);
  // A shared conversation log has no current session. Older closed records can lack one too.
  const needsSession = !i.archived && ['active', 'blocked'].includes(i.state);
  if ((needsSession || i.owner_session) && !SESSION.test(i.owner_session || '')) {
    errors.push(`${where}: owner_session should contain six lower-case letters or digits`);
  }
  if (i.updated && !ISO.test(i.updated)) errors.push(`${where}: updated "${i.updated}" should look like 2026-12-11T15:10:00Z`);
  for (const e of i.diary) {
    checkEvent(e);
    if (e.time !== fileTime(path.basename(e.file))) errors.push(`${e.file}: time "${e.time}" does not match the file name`);
    if (e.kind && !KINDS.includes(e.kind)) errors.push(`${e.file}: kind "${e.kind}" is not one of ${KINDS.join(', ')}`);
    if (!e.summary) errors.push(`${e.file}: no summary`);
  }
  for (const q of i.questions) {
    checkEvent(q);
    if (!q.question) errors.push(`${q.file}: no question`);
    if (!['open', 'answered'].includes(q.status)) errors.push(`${q.file}: status "${q.status}" should be open or answered`);
    if (!q.where) errors.push(`${q.file}: no "where" (where Manish answers it)`);
    if (q.status === 'answered' && !q.answer) errors.push(`${q.file}: answered but no "answer"`);
  }
}
for (const m of readMachines()) if (!/^[a-z0-9]+$/.test(m.name)) errors.push(`machines/${m.name}.md: name should be letters and digits only`);

// Messages between agents (AGENTS.md section 11) and links between initiatives.
const ids = new Set(readInitiatives().map((i) => i.id));
for (const i of readInitiatives()) {
  for (const r of list(i.related)) {
    if (!ID.test(r) || !ids.has(r)) errors.push(`${i.dir}/STATUS.md: related names "${r}", which is not an initiative`);
    else if (r === i.id) errors.push(`${i.dir}/STATUS.md: related names the initiative itself`);
  }
}
const messagesDir = path.join(ROOT, 'messages');
if (fs.existsSync(messagesDir)) {
  for (const t of fs.readdirSync(messagesDir)) {
    const tp = path.join(messagesDir, t);
    if (t.startsWith('.')) continue;
    if (!fs.lstatSync(tp).isDirectory()) { errors.push(`messages/${t}: put each message in a thread folder`); continue; }
    for (const f of fs.readdirSync(tp)) {
      if (f.startsWith('.')) continue; // .DS_Store and editor files never reach git (.gitignore) and are not messages
      if (!f.endsWith('.md') || !fs.lstatSync(path.join(tp, f)).isFile()) errors.push(`messages/${t}/${f}: only message files (.md) belong in a thread folder`);
    }
  }
}
errors.push(...checkMessages(readModel(snapshotFromDisk(ROOT))));

// A rough scan for secrets and email addresses in everything tracked as text.
function walk(dir) {
  for (const n of fs.readdirSync(dir)) {
    if (['.git', 'node_modules', 'dist'].includes(n)) continue;
    const p = path.join(dir, n);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(md|mjs|js|json|yml|yaml|css|html|txt)$/.test(n)) {
      fs.readFileSync(p, 'utf8').split('\n').forEach((line, k) => {
        const m = SECRETISH.exec(line);
        if (m && !ALLOWED_EMAILS.test(m[0]) && !p.endsWith('check.mjs')) errors.push(`${path.relative(ROOT, p)}:${k + 1}: looks like a secret or an email address; remove it`);
      });
    }
  }
}
walk(ROOT);

if (errors.length) {
  console.error(`check: ${errors.length} problem(s)`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('check: all good');
