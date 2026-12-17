// Weekly cleanup, run every Monday by .github/workflows/weekly.yml (or by hand).
//   node scripts/weekly.mjs [--now 2026-12-14T03:00:00Z] [--dry-run]
// 1. Writes weekly/<year>-W<week>.md for the week that just ended (kept for good).
// 2. Moves initiatives with state: done into archive/.
// 3. Deletes diary entries older than 14 days.
// 4. Deletes answered questions older than 14 days (open ones stay).
// 5. Deletes conversations in messages/ closed more than 14 days ago (open ones stay).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readInitiatives, isoWeek, weekStart, splitTag } from './lib.mjs';
import { readModel, snapshotFromDisk } from './messages.mjs';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const nowArg = args.indexOf('--now');
const now = nowArg >= 0 ? new Date(args[nowArg + 1]) : new Date();
if (Number.isNaN(now.getTime())) throw new Error('bad --now value');
const KEEP_DAYS = 14;

const log = (...a) => console.log(dry ? '[dry-run]' : '', ...a);

// ---------- 1. weekly summary ----------
const end = weekStart(now); // this Monday 00:00 UTC
const start = new Date(end.getTime() - 7 * 86400000);
const { year, week } = isoWeek(start);
const label = `${year}-W${String(week).padStart(2, '0')}`;
const day = (d) => d.toISOString().slice(0, 10);

const initiatives = readInitiatives();
const inWeek = (t) => { const d = new Date(t); return d >= start && d < end; };

const lines = [
  `# Week ${label} (${day(start)} to ${day(new Date(end.getTime() - 86400000))})`,
  '',
  `Written automatically on ${now.toISOString()} by scripts/weekly.mjs from the diary entries of that week.`,
  '',
];

const active = initiatives.map((i) => ({ ...i, week: i.diary.filter((e) => inWeek(e.time)) })).filter((i) => i.week.length);
const finished = initiatives.filter((i) => i.state === 'done' && i.updated && inWeek(i.updated));

lines.push('## Finished', '');
if (finished.length) for (const i of finished) lines.push(`- **${i.id}**: ${i.title || ''}. ${i.goal || ''}`);
else lines.push('- Nothing marked done this week.');
lines.push('');

lines.push('## By initiative', '');
if (!active.length) lines.push('- No diary entries this week.');
for (const i of active) {
  lines.push(`### ${i.id}: ${i.title || ''}`, '', `State: ${i.state}. Owner: ${i.owner || 'none'}. ${i.week.length} entries.`, '');
  for (const e of i.week) lines.push(`- ${e.time.slice(0, 16).replace('T', ' ')} ${e.agent || '?'} / session ${e.session || 'unrecorded'} (${e.kind || 'note'}): ${e.summary || ''}`);
  lines.push('');
}

lines.push('## By agent', '');
const byAgent = Object.create(null);
for (const i of active) for (const e of i.week) {
  const a = (e.agent || 'unknown') + ' / session ' + (e.session || 'unrecorded');
  byAgent[a] ??= { count: 0, initiatives: new Set() };
  byAgent[a].count++;
  byAgent[a].initiatives.add(i.id);
}
const agents = Object.keys(byAgent).sort();
if (!agents.length) lines.push('- None.');
for (const a of agents) {
  const { machine } = splitTag(a.split(' / ')[0]);
  lines.push(`- **${a}** (machine ${machine || '?'}): ${byAgent[a].count} entries on ${[...byAgent[a].initiatives].join(', ')}`);
}
lines.push('');

lines.push('## Conversations between agents', '');
const weekThreads = [...readModel(snapshotFromDisk(ROOT)).threads.values()]
  .map((t) => ({ t, n: t.messages.filter((m) => m.kind !== 'read' && inWeek(m.time)).length })).filter((x) => x.n);
if (!weekThreads.length) lines.push('- None.');
for (const { t, n } of weekThreads) {
  lines.push(`- ${t.id}: ${t.subject} (${n} message${n > 1 ? 's' : ''} this week, ${t.closed ? 'closed' : 'open'}, ${t.participants.length} sessions)`);
}
lines.push('');

const weeklyFile = path.join(ROOT, 'weekly', `${label}.md`);
log('write', path.relative(ROOT, weeklyFile));
if (!dry) {
  fs.mkdirSync(path.dirname(weeklyFile), { recursive: true });
  fs.writeFileSync(weeklyFile, lines.join('\n'));
}

// ---------- 2. archive finished initiatives ----------
for (const i of initiatives) {
  if (i.archived || i.state !== 'done') continue;
  const from = path.join(ROOT, i.dir);
  const to = path.join(ROOT, 'archive', i.project, i.topic);
  if (fs.existsSync(to)) { console.warn(`skip archive of ${i.id}: ${path.relative(ROOT, to)} already exists`); continue; }
  log('archive', i.id);
  if (!dry) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
    const projectDir = path.dirname(from);
    if (fs.readdirSync(projectDir).length === 0) fs.rmdirSync(projectDir);
  }
}

// ---------- 3. delete old diary entries ----------
const cutoff = new Date(now.getTime() - KEEP_DAYS * 86400000);
for (const i of readInitiatives()) {
  for (const e of i.diary) {
    const t = new Date(e.time);
    if (Number.isNaN(t.getTime()) || t >= cutoff) continue;
    log('delete', e.file);
    if (!dry) fs.unlinkSync(path.join(ROOT, e.file));
  }
}

// ---------- 4. delete old answered questions ----------
for (const i of readInitiatives()) {
  for (const q of i.questions) {
    if (q.status !== 'answered') continue;
    const t = new Date(q.answered || q.asked);
    if (Number.isNaN(t.getTime()) || t >= cutoff) continue;
    log('delete', q.file);
    if (!dry) fs.unlinkSync(path.join(ROOT, q.file));
  }
}

// ---------- 5. delete conversations closed more than 14 days ago ----------
for (const t of readModel(snapshotFromDisk(ROOT)).threads.values()) {
  const last = new Date(t.last);
  if (!t.closed || Number.isNaN(last.getTime()) || last >= cutoff) continue;
  // Only the message files it read: anything else in the folder stays for the format check to flag.
  for (const m of t.messages) {
    log('delete', m.path);
    if (!dry) fs.unlinkSync(path.join(ROOT, m.path));
  }
  const dir = path.join(ROOT, 'messages', t.id);
  if (!dry && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
}
log('done');
