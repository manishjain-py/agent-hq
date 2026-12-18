// Shared helpers: read initiatives, diary entries and machines from the repo.
// Plain Node (18+), no dependencies, so any agent or CI can run it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath, not URL.pathname: on Windows the pathname is "/C:/...", which path.resolve turns into "C:\C:\...".
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Keep quick chats and regular initiatives under the same family of project names.
export function projectName(repo) {
  return repo.replace(/^learnlikemagic(?=-|$)/, 'learn-like-magic');
}

/** Split "---\nkey: value\n---\nbody" into { meta, body }. Values are one line; "# comment" tails are dropped. */
export function parseFrontMatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].replace(/\s+#.*$/, '').trim();
    v = v.replace(/^["'](.*)["']$/, '$1');
    meta[kv[1]] = v;
  }
  return { meta, body: m[2] };
}

function isDir(p) {
  try { return fs.statSync(p).isDirectory(); } catch { return false; }
}

function listDirs(p) {
  return isDir(p) ? fs.readdirSync(p).filter((n) => !n.startsWith('.') && isDir(path.join(p, n))).sort() : [];
}

/** Diary entries of one initiative folder, oldest first. */
export function readDiary(dir, id) {
  const d = path.join(dir, 'diary');
  if (!isDir(d)) return [];
  return fs.readdirSync(d)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(d, f), 'utf8'));
      return { initiative: id, file: path.relative(ROOT, path.join(d, f)), ...meta, body: body.trim(), time: meta.time || fileTime(f) };
    });
}

/** Question files of one initiative folder, oldest first. */
export function readQuestions(dir, id) {
  const d = path.join(dir, 'questions');
  if (!isDir(d)) return [];
  return fs.readdirSync(d)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(d, f), 'utf8'));
      return { initiative: id, file: path.relative(ROOT, path.join(d, f)), ...meta, status: (meta.status || 'open').toLowerCase(), body: body.trim(), asked: meta.asked || fileTime(f) };
    });
}

/** "2026-12-11T150148Z--tag--session.md" -> "2026-12-11T15:01:48Z" */
export function fileTime(f) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2})(\d{2})(\d{2})Z/.exec(f);
  return m ? `${m[1]}T${m[2]}:${m[3]}:${m[4]}Z` : '';
}

/** All initiatives under initiatives/ (and archive/ when asked). */
export function readInitiatives({ includeArchive = true } = {}) {
  const out = [];
  const bases = includeArchive ? ['initiatives', 'archive'] : ['initiatives'];
  for (const base of bases) {
    const b = path.join(ROOT, base);
    for (const project of listDirs(b)) {
      for (const topic of listDirs(path.join(b, project))) {
        const dir = path.join(b, project, topic);
        const id = `${project}/${topic}`;
        const sf = path.join(dir, 'STATUS.md');
        const warnings = [];
        let meta = {}, body = '';
        if (fs.existsSync(sf)) ({ meta, body } = parseFrontMatter(fs.readFileSync(sf, 'utf8')));
        else warnings.push('STATUS.md missing');
        for (const k of ['title', 'goal', 'state', 'owner', 'updated']) if (!meta[k]) warnings.push(`STATUS.md has no "${k}"`);
        out.push({
          id,
          project,
          topic,
          archived: base === 'archive',
          dir: path.relative(ROOT, dir),
          ...meta,
          state: (meta.state || 'unknown').toLowerCase(),
          body,
          diary: readDiary(dir, id),
          questions: readQuestions(dir, id),
          warnings,
        });
      }
    }
  }
  return out;
}

export function readMachines() {
  const d = path.join(ROOT, 'machines');
  if (!isDir(d)) return [];
  return fs.readdirSync(d).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const { meta, body } = parseFrontMatter(fs.readFileSync(path.join(d, f), 'utf8'));
    return { name: meta.name || f.replace(/\.md$/, ''), ...meta, description: body.trim() };
  });
}

/** "duet-simplifyloopgmail-cloud" -> { tool, account, machine } */
export function splitTag(tag = '') {
  const [tool = '', account = '', ...rest] = tag.split('-');
  return { tool, account, machine: rest.join('-') };
}

/** ISO week { year, week } of a Date (UTC). */
export function isoWeek(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return { year: d.getUTCFullYear(), week: Math.ceil(((d - yearStart) / 86400000 + 1) / 7) };
}

/** Monday 00:00 UTC of the week holding `date`. */
export function weekStart(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() || 7) - 1));
  return d;
}
