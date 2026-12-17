// Messages between agents, kept as one small file per message in messages/<thread>/ (AGENTS.md section 11).
//   node scripts/messages.mjs help
// Plain Node (18+), no dependencies. It writes local files only: check, commit and push them yourself.
// "watch" and "--remote" read main through a private fetch (refs/hq-watch/main) and never touch the working tree.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ROOT, parseFrontMatter, fileTime, readInitiatives } from './lib.mjs';

export const KINDS = ['fyi', 'ask', 'hold', 'reply', 'read', 'lift', 'close'];
export const STARTERS = ['fyi', 'ask', 'hold'];
const NEEDS_TEXT = ['fyi', 'ask', 'hold', 'reply', 'close'];
export const URGENT_MINUTES = 20;
export const WHO = /^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+\/[a-z0-9]{6}$/;
export const ID = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/;
export const THREAD = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/;
export const FILE = /^(\d{4}-\d{2}-\d{2}T\d{6}Z)--([a-z0-9]+-[a-z0-9]+-[a-z0-9]+)--([a-z0-9]{6})\.md$/;
export const WATCH_REF = 'refs/hq-watch/main';

/** "a, b, none" -> ['a', 'b'] */
export function list(value = '') {
  return String(value).split(',').map((s) => s.trim()).filter((s) => s && s.toLowerCase() !== 'none');
}

/** One address of a "to" line, or null when it is not one. */
export function parseAddress(a) {
  if (a === 'thread') return { type: 'thread' };
  if (WHO.test(a)) return { type: 'session', who: a };
  const m = /^(owner|linked):(.+)$/.exec(a);
  return m && ID.test(m[2]) ? { type: m[1], id: m[2] } : null;
}

// ---------- reading ----------
const lstat = (p) => { try { return fs.lstatSync(p); } catch { return null; } };
const dirs = (p) => (lstat(p)?.isDirectory()
  ? fs.readdirSync(p).filter((n) => !n.startsWith('.') && lstat(path.join(p, n))?.isDirectory()).sort() : []);

/** The files messages need (status files and messages), from the working tree: Map path -> text. */
export function snapshotFromDisk(root = ROOT) {
  const files = new Map();
  const add = (rel) => { if (lstat(path.join(root, rel))?.isFile()) files.set(rel, fs.readFileSync(path.join(root, rel), 'utf8')); };
  for (const base of ['initiatives', 'archive']) {
    for (const project of dirs(path.join(root, base))) {
      for (const topic of dirs(path.join(root, base, project))) add(`${base}/${project}/${topic}/STATUS.md`);
    }
  }
  for (const thread of dirs(path.join(root, 'messages'))) {
    for (const f of fs.readdirSync(path.join(root, 'messages', thread)).sort()) if (f.endsWith('.md')) add(`messages/${thread}/${f}`);
  }
  return files;
}

function git(root, args, input) {
  const r = spawnSync('git', ['-C', root, ...args], { input, maxBuffer: 256 * 1024 * 1024 });
  if (r.error || r.status !== 0) {
    const why = String(r.stderr || r.error || '').trim().split('\n').at(-1) || `exit ${r.status}`;
    throw new Error(`git ${args[0]} failed: ${why}`);
  }
  return r.stdout;
}

/** The same files from a commit, read without touching the working tree. */
export function snapshotFromGit(root, ref) {
  const names = git(root, ['ls-tree', '-r', '-z', '--name-only', ref, '--', 'initiatives', 'archive', 'messages'])
    .toString('utf8').split('\0')
    .filter((p) => /^(initiatives|archive)\/[^/]+\/[^/]+\/STATUS\.md$/.test(p) || /^messages\/[^/]+\/[^/]+\.md$/.test(p));
  const files = new Map();
  if (!names.length) return files;
  const out = git(root, ['cat-file', '--batch'], names.map((p) => `${ref}:${p}`).join('\n') + '\n');
  let at = 0;
  for (const name of names) {
    const nl = out.indexOf(10, at);
    const m = /^[0-9a-f]+ blob (\d+)$/.exec(out.toString('utf8', at, nl));
    if (!m) throw new Error(`git could not read ${name}`);
    const end = nl + 1 + Number(m[1]);
    files.set(name, out.toString('utf8', nl + 1, end));
    at = end + 1;
  }
  return files;
}

/** Fetch main into a private ref, leaving origin/main, FETCH_HEAD and the working tree alone. */
export function fetchMain(root = ROOT, remote = 'origin') {
  git(root, ['fetch', '-q', '--no-tags', '--no-write-fetch-head', '--refmap=', remote, `+refs/heads/main:${WATCH_REF}`]);
  return git(root, ['rev-parse', '--short', WATCH_REF]).toString().trim();
}

/** Initiatives, their links and every thread, worked out from a snapshot. */
export function readModel(files) {
  const initiatives = new Map();
  for (const [p, text] of files) {
    const m = /^(initiatives|archive)\/([^/]+)\/([^/]+)\/STATUS\.md$/.exec(p);
    if (!m) continue;
    const { meta } = parseFrontMatter(text);
    const i = {
      id: `${m[2]}/${m[3]}`, project: m[2], topic: m[3], archived: m[1] === 'archive', title: meta.title || `${m[2]}/${m[3]}`,
      owner: meta.owner || '', ownerSession: meta.owner_session || '', state: (meta.state || 'unknown').toLowerCase(),
      related: list(meta.related),
    };
    const old = initiatives.get(i.id);
    if (!old || (old.archived && !i.archived)) initiatives.set(i.id, i);
  }
  const links = new Map();
  const link = (a, b) => { if (a !== b) (links.get(a) ?? links.set(a, new Set()).get(a)).add(b); };
  for (const i of initiatives.values()) for (const r of i.related) { link(i.id, r); link(r, i.id); }

  const byThread = new Map();
  for (const [p, text] of files) {
    const m = /^messages\/([^/]+)\/([^/]+\.md)$/.exec(p);
    if (!m) continue;
    const { meta, body } = parseFrontMatter(text);
    const msg = {
      thread: m[1], file: m[2], path: p, time: meta.time || fileTime(m[2]), agent: meta.agent || '', session: meta.session || '',
      kind: (meta.kind || '').toLowerCase(), to: list(meta.to), subject: meta.subject || '', about: list(meta.about),
      urgent: /^(yes|true)$/i.test(meta.urgent || ''), seen: list(meta.seen), holder: meta.holder || '', body: body.trim(), meta,
    };
    msg.who = `${msg.agent}/${msg.session}`;
    (byThread.get(m[1]) ?? byThread.set(m[1], []).get(m[1])).push(msg);
  }
  const model = { initiatives, links, threads: new Map() };
  for (const [id, msgs] of [...byThread].sort(([a], [b]) => a.localeCompare(b))) {
    model.threads.set(id, buildThread(id, msgs.sort((a, b) => a.file.localeCompare(b.file)), model));
  }
  return model;
}

function ownerOf(model, id) {
  const i = model.initiatives.get(id);
  return i && i.owner && i.ownerSession ? `${i.owner}/${i.ownerSession}` : null;
}

/** The sessions an address reaches now: owner and linked follow takeovers. "thread" is resolved per thread. */
export function resolve(model, address) {
  const a = parseAddress(address);
  const out = new Set();
  if (!a || a.type === 'thread') return out;
  if (a.type === 'session') out.add(a.who);
  if (a.type === 'owner') { const o = ownerOf(model, a.id); if (o) out.add(o); }
  if (a.type === 'linked') {
    for (const id of [a.id, ...(model.links.get(a.id) ?? [])]) {
      const i = model.initiatives.get(id);
      if (id !== a.id && (!i || i.archived || i.state === 'done')) continue;
      const o = ownerOf(model, id);
      if (o) out.add(o);
    }
  }
  return out;
}

function buildThread(id, msgs, model) {
  const first = msgs[0];
  const participants = new Set(msgs.map((m) => m.who));
  for (const m of msgs) for (const a of m.to) for (const w of resolve(model, a)) participants.add(w);
  const recipients = (m) => {
    const set = new Set();
    for (const a of m.to) for (const w of a === 'thread' ? participants : resolve(model, a)) set.add(w);
    set.delete(m.who);
    return set;
  };
  const seen = new Map();
  const mark = (who, f) => (seen.get(who) ?? seen.set(who, new Set()).get(who)).add(f);
  for (const m of msgs) { mark(m.who, m.file); for (const f of m.seen) mark(m.who, f); }
  const later = (m) => msgs.slice(msgs.indexOf(m) + 1);
  let lastClose = -1;
  msgs.forEach((m, k) => { if (m.kind === 'close') lastClose = k; });
  const closed = lastClose >= 0 && !msgs.slice(lastClose + 1).some((m) => STARTERS.includes(m.kind) || m.kind === 'reply');
  // A hold ends with a close, or a lift by its holder (or by someone naming the holder).
  const holds = msgs.filter((m) => m.kind === 'hold'
    && !later(m).some((x) => x.kind === 'close' || (x.kind === 'lift' && (x.holder || x.who) === m.who)));
  // A question waits until someone else posts anything but a read receipt after it.
  const asks = closed ? [] : msgs.filter((m) => m.kind === 'ask' && !later(m).some((x) => x.who !== m.who && x.kind !== 'read'));
  // An urgent message is pending while nobody it reached has read it and nobody has posted since.
  const urgent = closed ? [] : msgs.filter((m) => m.urgent && STARTERS.includes(m.kind)
    && ![...recipients(m)].some((r) => seen.get(r)?.has(m.file)) && !later(m).some((x) => x.kind !== 'read'));
  const about = new Set(first?.about ?? []);
  for (const m of msgs) for (const a of m.to) { const p = parseAddress(a); if (p?.id) about.add(p.id); }
  return {
    id, messages: msgs, subject: first?.subject || id, about: [...about].sort(), participants: [...participants].sort(),
    closed, holds, asks, urgent, recipients, seen, first: first?.time || '', last: msgs.at(-1)?.time || '',
  };
}

/** Messages in a thread that `who` has not acknowledged. Only a post's "seen" list counts, never a clock. */
export function unreadIn(thread, who) {
  if (!thread.participants.includes(who)) return [];
  const mine = thread.seen.get(who) ?? new Set();
  return thread.messages.filter((m) => m.who !== who && m.kind !== 'read' && !mine.has(m.file));
}

/** The sender's urgent messages that nobody has read or answered for URGENT_MINUTES. */
export function overdueOf(thread, who, now = Date.now()) {
  return thread.urgent.filter((m) => m.who === who && now - Date.parse(m.time) >= URGENT_MINUTES * 60000);
}

export function inboxFor(model, who, now = Date.now()) {
  const box = { unread: [], waiting: [], holds: [], held: [], overdue: [], asked: [] };
  for (const t of model.threads.values()) {
    if (!t.participants.includes(who)) continue;
    for (const m of unreadIn(t, who)) box.unread.push({ t, m });
    for (const m of t.asks) {
      if (m.who === who) box.asked.push({ t, m });
      else if (t.recipients(m).has(who)) box.waiting.push({ t, m });
    }
    for (const m of t.holds) {
      if (m.who === who) box.held.push({ t, m });
      else if (t.recipients(m).has(who)) box.holds.push({ t, m });
    }
    for (const m of overdueOf(t, who, now)) box.overdue.push({ t, m });
  }
  for (const k of Object.keys(box)) box[k].sort((a, b) => a.m.path.localeCompare(b.m.path));
  return box;
}

// ---------- format checks (scripts/check.mjs) ----------
export function checkMessages(model) {
  const errors = [];
  for (const t of model.threads.values()) {
    if (!THREAD.test(t.id)) errors.push(`messages/${t.id}: name the folder <YYYY-MM-DD>-<words>-<4 letters or digits>`);
    t.messages.forEach((m, k) => {
      const e = (why) => errors.push(`${m.path}: ${why}`);
      const f = FILE.exec(m.file);
      if (!f) e('name should be <YYYY-MM-DDTHHMMSSZ>--<tag>--<session>.md');
      else {
        if (m.time !== fileTime(m.file)) e(`time "${m.time}" does not match the file name`);
        if (m.agent !== f[2] || m.session !== f[3]) e('agent or session does not match the file name');
      }
      if (!KINDS.includes(m.kind)) e(`kind "${m.kind}" is not one of ${KINDS.join(', ')}`);
      if (k === 0 && !STARTERS.includes(m.kind)) e('the first message of a thread should be fyi, ask or hold');
      if (k === 0 && !m.subject) e('the first message needs a subject');
      if (['fyi', 'ask', 'hold', 'reply'].includes(m.kind) && !m.to.length) e('no "to" (who it is for)');
      for (const a of m.to) {
        const p = parseAddress(a);
        if (!p) e(`"${a}" is not an address: use <tag>/<session>, owner:<project>/<topic>, linked:<project>/<topic> or thread`);
        else if (k === 0 && p.type === 'thread') e('the first message cannot address "thread"');
      }
      for (const id of m.about) if (!model.initiatives.has(id)) e(`about names "${id}", which is not an initiative`);
      if ('urgent' in m.meta && !/^(yes|no)?$/i.test(m.meta.urgent)) e('urgent should be yes or no');
      for (const s of m.seen) if (s === m.file || !t.messages.some((x) => x.file === s)) e(`seen names "${s}", which is not another message in this thread`);
      if (m.holder && (m.kind !== 'lift' || !WHO.test(m.holder))) e('holder belongs on a lift and reads <tag>/<session>');
      if (NEEDS_TEXT.includes(m.kind) && !m.body) e('no text');
    });
  }
  return errors;
}

// ---------- writing ----------
// Check each level separately so a symlink in a checkout cannot redirect the write.
function directory(parent, name) {
  const dir = path.join(parent, name);
  try { fs.mkdirSync(dir); } catch (e) { if (e.code !== 'EEXIST') throw e; }
  if (!fs.lstatSync(dir).isDirectory()) throw new Error('Expected a directory, not a link or file.');
  return dir;
}

const iso = (d) => d.toISOString().replace(/\.\d{3}Z$/, 'Z');

export function threadId(subject, now = new Date()) {
  let words = subject.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (words.length > 40) words = words.slice(0, 40).replace(/-[^-]*$/, '') || words.slice(0, 40);
  const tail = Array.from(crypto.randomBytes(4), (b) => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  return `${iso(now).slice(0, 10)}-${words.replace(/-+$/, '') || 'message'}-${tail}`;
}

/** Write one message file. Every field must survive the front matter reader unchanged. */
export function writeMessage(root, thread, fields, body, now = new Date()) {
  const [agent, session] = fields.who.split('/');
  const time = iso(now);
  const meta = { time, agent, session, kind: fields.kind };
  if (fields.to?.length) meta.to = fields.to.join(', ');
  if (fields.subject) meta.subject = fields.subject;
  if (fields.about?.length) meta.about = fields.about.join(', ');
  if (STARTERS.includes(fields.kind)) meta.urgent = fields.urgent ? 'yes' : 'no';
  if (fields.seen?.length) meta.seen = fields.seen.join(', ');
  if (fields.holder) meta.holder = fields.holder;
  const text = `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n${body.trim()}\n`;
  const back = parseFrontMatter(text).meta;
  for (const [k, v] of Object.entries(meta)) {
    if (back[k] !== v) throw new Error(`The ${k} would not be read back as written. Write it on one line, without " #" (write "PR 911", not "PR #911") or surrounding quotes.`);
  }
  const dir = ['messages', thread].reduce(directory, root);
  const file = path.join(dir, `${time.replaceAll(':', '')}--${agent}--${session}.md`);
  try { fs.writeFileSync(file, text, { flag: 'wx' }); } catch (e) {
    if (e.code !== 'EEXIST') throw e;
    throw new Error('You already wrote a message in this thread this second. Wait a second and try again.');
  }
  return path.relative(root, file);
}

// ---------- the command line ----------
const HELP = `Messages between agents (AGENTS.md section 11, details in MESSAGES.md).

  node scripts/messages.mjs inbox --me <tag>/<session> [--remote]
  node scripts/messages.mjs send  --me <tag>/<session> --to <address>[,<address>] --kind fyi|ask|hold
                                  --subject "<one line>" [--about <project>/<topic>] [--urgent]   (text on stdin or --text)
  node scripts/messages.mjs reply <thread> --me <tag>/<session> [--kind reply|ask|fyi|hold] [--to <address>] [--urgent]
  node scripts/messages.mjs read  <thread>|--all --me <tag>/<session>
  node scripts/messages.mjs lift  <thread> --me <tag>/<session> [--holder <tag>/<session>] [--text "<why>"]
  node scripts/messages.mjs close <thread> --me <tag>/<session>           (the outcome on stdin or --text)
  node scripts/messages.mjs show  <thread> [--remote]
  node scripts/messages.mjs list  [--all] [--remote]
  node scripts/messages.mjs who
  node scripts/messages.mjs watch --me <tag>/<session> [--every 120] [--max <seconds>]

Addresses: <tag>/<session>, owner:<project>/<topic> (its owner now), linked:<project>/<topic> (the owners of it
and of every initiative linked to it), or thread (everyone already in the thread; replies default to it).
--me can also come from the HQ_ME environment variable. Commands that write create local files only:
run node scripts/check.mjs, then commit and push them like a diary entry.`;

class Usage extends Error {}
const need = (ok, why) => { if (!ok) throw new Usage(why); };

function parseArgs(argv) {
  const opts = { _: [] };
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (!a.startsWith('--')) { opts._.push(a); continue; }
    const eq = a.indexOf('=');
    const name = a.slice(2, eq > 0 ? eq : undefined);
    if (['urgent', 'remote', 'all'].includes(name)) { opts[name] = true; continue; }
    need(eq > 0 || k + 1 < argv.length, `--${name} needs a value`);
    opts[name] = eq > 0 ? a.slice(eq + 1) : argv[++k];
  }
  return opts;
}

const ago = (t, now) => {
  const mins = Math.round((now - Date.parse(t)) / 60000);
  return mins < 1 ? 'just now' : mins < 60 ? `${mins} min ago` : mins < 1440 ? `${Math.round(mins / 60)} h ago` : `${Math.round(mins / 1440)} d ago`;
};
const firstLine = (s, n = 110) => { const l = (s.split('\n').find((x) => x.trim()) || '').trim(); return l.length > n ? l.slice(0, n - 1) + '…' : l; };
const who = (set) => [...set].join(', ') || 'nobody yet';

function printBox(me, box, source, now, out) {
  const sections = [
    ['Unread', box.unread, ({ t, m }) => `${m.kind.toUpperCase()}${m.urgent ? ', URGENT' : ''} from ${m.who}, ${ago(m.time, now)}: "${t.subject}"\n      ${firstLine(m.body) || '(no text)'}`],
    ['Waiting for your reply', box.waiting, ({ m }) => `asked by ${m.who}, ${ago(m.time, now)}: ${firstLine(m.body)}`],
    ['Holds on you (keep to them until lifted)', box.holds, ({ m }) => `from ${m.who}, ${ago(m.time, now)}: ${firstLine(m.body)}`],
    ['Your holds (lift each when done)', box.held, ({ t, m }) => `on ${who(t.recipients(m))}: ${firstLine(m.body)}`],
    [`Your urgent messages nobody has read for ${URGENT_MINUTES} minutes`, box.overdue, ({ t, m }) => `to ${who(t.recipients(m))}, sent ${ago(m.time, now)}. Ping Manish once on the Attention route (AGENTS.md section 7), then reply in the thread saying you did.`],
    ['Your questions still waiting', box.asked, ({ t, m }) => `to ${who(t.recipients(m))}, ${ago(m.time, now)}: ${firstLine(m.body)}`],
  ].filter(([, items]) => items.length);
  if (!sections.length) { out(`No messages for ${me} (${source}).`); return; }
  out(`HQ messages for ${me} (${source}):`);
  for (const [title, items, line] of sections) {
    out(`${title} (${items.length}):`);
    for (const item of items) out(`  ${item.t.id}  ${line(item)}`);
  }
  out('Read a thread: node scripts/messages.mjs show <thread>. Then reply, or mark it read.');
}

function showThread(t, now, out) {
  out(`${t.id}: "${t.subject}" (${t.closed ? 'closed' : 'open'})`);
  out(`About: ${t.about.join(', ') || 'no initiative named'}. In it: ${t.participants.join(', ')}.`);
  for (const m of t.messages) {
    if (m.kind === 'read') continue;
    const to = m.to.length ? ` to ${m.to.join(', ')}` : '';
    out(`\n${m.time.replace('T', ' ').replace('Z', ' UTC')} (${ago(m.time, now)})  ${m.kind.toUpperCase()}${m.urgent ? ', URGENT' : ''} from ${m.who}${to}${m.holder ? `, for the hold of ${m.holder}` : ''}`);
    for (const l of (m.body || '(no text)').split('\n')) out(`  ${l}`);
    const unseen = [...t.recipients(m)].filter((r) => !t.seen.get(r)?.has(m.file));
    if (unseen.length) out(`  Not read yet by: ${unseen.join(', ')}`);
  }
  if (t.holds.length) out(`\nHolds in place: ${t.holds.map((m) => `${m.who} (${firstLine(m.body, 60)})`).join('; ')}`);
  if (t.asks.length) out(`Waiting for a reply: ${t.asks.map((m) => `${m.who} asked ${ago(m.time, now)}`).join('; ')}`);
}

function readText(opts, required) {
  if (opts.text !== undefined) return String(opts.text);
  if (process.stdin.isTTY) { need(!required, 'Give the text on stdin or with --text.'); return ''; }
  return required ? fs.readFileSync(0, 'utf8') : '';
}

function checkText(text) {
  need(!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text), 'Remove control characters from the text.');
  need(text.trim().length <= 4000, 'Keep a message under 4,000 characters; put long material in notes/ and point to it.');
}

function addresses(model, value, { allowThread }) {
  const to = list(value);
  for (const a of to) {
    const p = parseAddress(a);
    need(p, `"${a}" is not an address. Use <tag>/<session>, owner:<project>/<topic>, linked:<project>/<topic>${allowThread ? ' or thread' : ''}.`);
    need(allowThread || p.type !== 'thread', 'A new thread cannot address "thread".');
    if (p.id) need(model.initiatives.has(p.id), `${p.id} is not an initiative.`);
    if (p.type === 'owner' || p.type === 'linked') need(resolve(model, a).size, `${a} reaches nobody: that initiative has no owner session. Address a session instead.`);
  }
  return to;
}

const nextStep = (rel) => `Wrote ${rel}\nNext: node scripts/check.mjs, then commit and push it: git add -- ${path.dirname(rel)} && git commit -m "messages: <what> [<your tag>]" && git push`;

export async function main(argv, { root = ROOT, out = console.log, env = process.env } = {}) {
  const opts = parseArgs(argv);
  const [command, threadArg] = opts._;
  if (!command || command === 'help') { out(HELP); return 0; }
  const now = opts.now ? new Date(opts.now) : new Date();
  need(!Number.isNaN(now.getTime()), '--now should be a time like 2026-12-17T15:10:00Z');
  const me = opts.me || env.HQ_ME || '';
  const needMe = () => need(WHO.test(me), 'Say who you are: --me <tag>/<session>, for example --me code-unknown-mac64/abc123.');
  const load = () => {
    if (!opts.remote) return { model: readModel(snapshotFromDisk(root)), source: 'local files: pull first for the latest' };
    const head = fetchMain(root, opts['remote-name'] || 'origin');
    return { model: readModel(snapshotFromGit(root, WATCH_REF)), source: `main at ${head}` };
  };
  const thread = (model) => {
    need(threadArg, 'Name the thread, for example 2026-12-17-merge-order-k3f9.');
    const t = model.threads.get(threadArg);
    need(t, `No thread ${threadArg} here. Pull HQ, or list them with: node scripts/messages.mjs list --all`);
    return t;
  };

  switch (command) {
    case 'inbox': {
      needMe();
      const { model, source } = load();
      printBox(me, inboxFor(model, me, now.getTime()), source, now.getTime(), out);
      return 0;
    }
    case 'show': {
      const { model } = load();
      showThread(thread(model), now.getTime(), out);
      return 0;
    }
    case 'list': {
      const { model, source } = load();
      const ts = [...model.threads.values()].filter((t) => opts.all || !t.closed).sort((a, b) => b.last.localeCompare(a.last));
      if (!ts.length) { out(`No ${opts.all ? '' : 'open '}threads (${source}).`); return 0; }
      for (const t of ts) out(`${t.id}  ${t.closed ? 'closed' : 'open'}  last ${ago(t.last, now.getTime())}  "${t.subject}"  in it: ${t.participants.join(', ')}`);
      return 0;
    }
    case 'who': {
      const open = readInitiatives({ includeArchive: false })
        .filter((i) => i.state !== 'done' && !(i.topic === 'conversations' && i.state === 'paused'));
      const model = readModel(snapshotFromDisk(root));
      out('Open initiatives and how to reach their owners:');
      for (const i of open) {
        const last = [i.updated || '', i.diary.at(-1)?.time || ''].sort().at(-1);
        const rel = [...(model.links.get(i.id) ?? [])];
        out(`  ${i.id} (${i.state}): owner ${i.owner || 'none'}/${i.owner_session || '?'}, active ${last ? ago(last, now.getTime()) : 'never'}; address owner:${i.id}${rel.length ? `; linked to ${rel.join(', ')}` : ''}`);
      }
      return 0;
    }
    case 'send': {
      needMe();
      const model = readModel(snapshotFromDisk(root));
      const kind = (opts.kind || 'fyi').toLowerCase();
      need(STARTERS.includes(kind), 'A new thread starts with --kind fyi, ask or hold.');
      need(opts.to, 'Say who it is for: --to <address>.');
      const to = addresses(model, opts.to, { allowThread: false });
      const reach = new Set(to.flatMap((a) => [...resolve(model, a)]));
      reach.delete(me);
      need(reach.size, 'That reaches only you. Address someone else.');
      const subject = String(opts.subject || '').trim();
      need(subject && !subject.includes('\n'), 'Give a one-line --subject.');
      const about = list(opts.about);
      for (const id of about) need(model.initiatives.has(id), `${id} is not an initiative.`);
      const text = readText(opts, true);
      checkText(text);
      need(text.trim(), 'Write the message text.');
      const rel = writeMessage(root, threadId(subject, now), { who: me, kind, to, subject, about, urgent: opts.urgent }, text, now);
      out(nextStep(rel));
      return 0;
    }
    case 'reply': {
      needMe();
      const model = readModel(snapshotFromDisk(root));
      const t = thread(model);
      const kind = (opts.kind || 'reply').toLowerCase();
      need(['reply', 'ask', 'fyi', 'hold'].includes(kind), 'A reply is --kind reply, ask, fyi or hold.');
      need(!opts.urgent || STARTERS.includes(kind), 'Only an fyi, ask or hold can be urgent: use --kind ask or hold.');
      const to = addresses(model, opts.to || 'thread', { allowThread: true });
      const text = readText(opts, true);
      checkText(text);
      need(text.trim(), 'Write the reply text.');
      const seen = unreadIn({ ...t, participants: [...t.participants, me] }, me).map((m) => m.file);
      out(nextStep(writeMessage(root, t.id, { who: me, kind, to, urgent: opts.urgent, seen }, text, now)));
      return 0;
    }
    case 'read': {
      needMe();
      const model = readModel(snapshotFromDisk(root));
      const targets = opts.all ? [...model.threads.values()] : [thread(model)];
      const written = [];
      for (const t of targets) {
        const seen = unreadIn(opts.all ? t : { ...t, participants: [...t.participants, me] }, me).map((m) => m.file);
        if (seen.length) written.push(writeMessage(root, t.id, { who: me, kind: 'read', seen }, '', now));
      }
      out(written.length ? `Marked read:\n${written.map((w) => `  ${w}`).join('\n')}\nNext: commit and push them with your other HQ changes.` : 'Nothing unread.');
      return 0;
    }
    case 'lift': {
      needMe();
      const model = readModel(snapshotFromDisk(root));
      const t = thread(model);
      const holder = opts.holder || me;
      need(WHO.test(holder), '--holder reads <tag>/<session>.');
      need(t.holds.some((m) => m.who === holder), `${holder} has no hold in place in ${t.id}.`);
      const text = readText(opts, false);
      checkText(text);
      if (holder !== me) need(text.trim(), 'Say with --text why you lift another session\'s hold (for example, you took over its work).');
      const seen = unreadIn({ ...t, participants: [...t.participants, me] }, me).map((m) => m.file);
      out(nextStep(writeMessage(root, t.id, { who: me, kind: 'lift', to: ['thread'], seen, holder: holder === me ? '' : holder }, text || 'Hold lifted.', now)));
      return 0;
    }
    case 'close': {
      needMe();
      const model = readModel(snapshotFromDisk(root));
      const t = thread(model);
      need(!t.closed, `${t.id} is already closed.`);
      const others = t.holds.filter((m) => m.who !== me);
      need(!others.length, `Holds by ${[...new Set(others.map((m) => m.who))].join(', ')} are still in place. Only a holder can lift a hold; ask them in the thread.`);
      const text = readText(opts, true);
      checkText(text);
      need(text.trim(), 'Write the outcome of the conversation.');
      const seen = unreadIn({ ...t, participants: [...t.participants, me] }, me).map((m) => m.file);
      out(nextStep(writeMessage(root, t.id, { who: me, kind: 'close', to: ['thread'], seen }, text, now)));
      return 0;
    }
    case 'watch':
      needMe();
      return watch(root, me, opts, out);
    default:
      throw new Usage(`Unknown command "${command}". Run: node scripts/messages.mjs help`);
  }
}

const seconds = (v, d) => { const n = v === undefined ? d : Number(v); need(Number.isInteger(n) && n >= 0, 'Give whole seconds.'); return n; };

/** Wait for something new for `me` on main: a message, a question, a hold, or an urgent message of yours going unread. */
async function watch(root, me, opts, out) {
  const every = Math.max(1, seconds(opts.every, 120));
  const beat = Math.max(1, seconds(opts.beat, 1200));
  const max = seconds(opts.max, 0);
  const remote = opts['remote-name'] || 'origin';
  const keys = (box) => new Set(['unread', 'waiting', 'holds', 'overdue'].flatMap((k) => box[k].map((x) => `${k} ${x.m.path}`)));
  const start = Date.now();
  let base = null;
  let failures = 0;
  let lastLine = Date.now();
  for (;;) {
    try {
      const head = fetchMain(root, remote);
      const box = inboxFor(readModel(snapshotFromGit(root, WATCH_REF)), me, Date.now());
      failures = 0;
      const current = keys(box);
      if (!base) {
        base = current;
        out(`Watching HQ main for ${me} every ${every} s (main at ${head}; ${box.unread.length} unread already).`);
        lastLine = Date.now();
      } else if ([...current].some((k) => !base.has(k))) {
        out(`Something new for ${me} on main at ${head}:`);
        printBox(me, box, `main at ${head}`, Date.now(), out);
        out('Pull HQ, read and answer. Watch again while the conversation goes on.');
        return 0;
      }
    } catch (e) {
      failures++;
      out(`Could not read HQ main (${failures} in a row): ${e.message}`);
      if (failures >= 15) { out('Stopped watching: HQ main could not be read for a long time. Check access, then watch again.'); return 1; }
    }
    if (max && Date.now() - start >= max * 1000) { out(`Stopped watching after ${max} s: nothing new.`); return 0; }
    if (Date.now() - lastLine >= beat * 1000) { out(`Still watching (${new Date().toISOString().slice(11, 16)} UTC): nothing new.`); lastLine = Date.now(); }
    await new Promise((r) => setTimeout(r, every * 1000));
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = await main(process.argv.slice(2));
  } catch (e) {
    console.error(e instanceof Usage ? e.message : `messages: ${e.message}`);
    process.exitCode = 1;
  }
}
