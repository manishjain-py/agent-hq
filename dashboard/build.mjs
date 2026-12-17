// Builds the public dashboard from the repo's files into dashboard/dist/.
//   node dashboard/build.mjs
// Plain Node (18+), no dependencies. The deploy workflow (.github/workflows/deploy.yml) runs this on every push.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, readInitiatives, readMachines, splitTag, parseFrontMatter } from '../scripts/lib.mjs';
import { snapshotFromDisk, readModel, inboxFor, parseAddress } from '../scripts/messages.mjs';

const OUT = path.join(ROOT, 'dashboard', 'dist');
const now = new Date();
const REPO_URL = 'https://github.com/manishjain-py/agent-hq';

// ---------- tiny, safe markdown ----------
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^(https?:\/\/|\/|#|\.\.?\/)/i.test(u) && !/^javascript:/i.test(u) ? u : '#');

function inline(s) {
  let t = esc(s);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, txt, url) => `<a href="${esc(safeUrl(url.replace(/&amp;/g, '&')))}">${txt}</a>`);
  t = t.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (_, pre, url) => `${pre}<a href="${url}">${url}</a>`);
  return t;
}

export function markdown(src = '') {
  const lines = src.replace(/\r/g, '').split('\n');
  const html = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      html.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`);
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { const n = Math.min(h[1].length + 1, 6); html.push(`<h${n}>${inline(h[2])}</h${n}>`); i++; continue; }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let item = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '');
        item = item.replace(/^\[ \]\s*/, '☐ ').replace(/^\[x\]\s*/i, '☑ ');
        items.push(`<li>${inline(item)}</li>`);
        i++;
      }
      html.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const body = rows.filter((r) => !/^\s*\|[\s|:-]+\|\s*$/.test(r));
      if (!body.length) { html.push(`<p>${inline(rows.join(' '))}</p>`); continue; } // only divider rows: not a table
      const [head, ...rest] = body;
      html.push(`<table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rest.map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      html.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`);
      continue;
    }
    if (!line.trim()) { i++; continue; }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|\s*([-*]|\d+\.)\s|\s*\||>)/.test(lines[i])) buf.push(lines[i++]);
    html.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return html.join('\n');
}

// ---------- data ----------
const initiatives = readInitiatives();
const machines = readMachines();
const ORDER = { blocked: 0, active: 1, paused: 2, unknown: 3, done: 4 };
const byUpdated = (a, b) => String(b.updated || '').localeCompare(String(a.updated || ''));
// Each project can keep one shared log of notes. It has no active owner or pending work.
const sharedLog = (i) => i.topic === 'conversations' && i.state === 'paused';
const conversations = initiatives.filter((i) => !i.archived && sharedLog(i));
const open = initiatives.filter((i) => !i.archived && !sharedLog(i) && i.state !== 'done').sort((a, b) => (ORDER[a.state] ?? 3) - (ORDER[b.state] ?? 3) || byUpdated(a, b));
const finished = initiatives.filter((i) => i.archived || i.state === 'done').sort(byUpdated);
const allEntries = initiatives.flatMap((i) => i.diary.map((e) => ({ ...e, title: i.title }))).sort((a, b) => String(b.time).localeCompare(String(a.time)));
const weekAgo = new Date(now.getTime() - 7 * 86400000);
const lastWeek = allEntries.filter((e) => new Date(e.time) >= weekAgo);
const slug = (id) => id.replace('/', '--');
const openQs = initiatives.filter((i) => !i.archived).flatMap((i) => i.questions.filter((q) => q.status === 'open').map((q) => ({ ...q, title: i.title, owner: i.owner })))
  .sort((a, b) => String(a.asked).localeCompare(String(b.asked)));
// Messages between agents (AGENTS.md section 11).
const mail = readModel(snapshotFromDisk(ROOT));
const threads = [...mail.threads.values()].sort((a, b) => String(b.last).localeCompare(String(a.last)));
const openThreads = threads.filter((t) => !t.closed);
const closedThreads = threads.filter((t) => t.closed);
const total = (key) => openThreads.reduce((n, t) => n + t[key].length, 0);
const urgentCount = total('urgent');
const weeklyDir = path.join(ROOT, 'weekly');
const weeklies = fs.existsSync(weeklyDir) ? fs.readdirSync(weeklyDir).filter((f) => f.endsWith('.md')).sort().reverse() : [];

// ---------- html ----------
const when = (iso) => (iso ? `<time datetime="${esc(iso)}">${esc(String(iso).replace('T', ' ').replace(/:\d\dZ?$/, '').replace(/Z$/, ''))} UTC</time>` : '<span class="muted">never</span>');
const badge = (s) => `<span class="badge s-${esc(s)}">${esc(s)}</span>`;
const tag = (t) => {
  if (!t) return '<span class="muted">no owner</span>';
  const { tool, account, machine } = splitTag(t);
  return `<span class="tag" title="tool ${esc(tool)}, account ${esc(account)}, machine ${esc(machine)}">${esc(t)}</span>`;
};

const identity = (agent, session) => `<span class="identity">${tag(agent)} <span class="session">session ${esc(session || 'unrecorded')}</span></span>`;

function page(title, body, depth = 0) {
  const up = depth ? '../' : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)} · agent-hq</title><link rel="stylesheet" href="${up}style.css"></head>
<body><header><a class="brand" href="${up}index.html">agent-hq</a><nav><a href="${up}index.html">Now</a><a href="${up}input.html">Needs input${openQs.length ? ` <span class="count">${openQs.length}</span>` : ''}</a><a href="${up}messages.html">Messages${urgentCount ? ` <span class="count">${urgentCount}</span>` : ''}</a><a href="${up}week.html">Last week</a><a href="${up}agents.html">Agents</a><a href="${REPO_URL}">Repo</a></nav></header>
<main>${body}</main>
<footer>Built ${when(now.toISOString())} from <a href="${REPO_URL}">the repo</a>. Times show as UTC until your browser converts them.</footer>
<script>
for (const t of document.querySelectorAll('time[datetime]')) {
  const d = new Date(t.getAttribute('datetime')); if (isNaN(d)) continue;
  const mins = Math.round((Date.now() - d) / 60000);
  const ago = mins < 1 ? 'just now' : mins < 60 ? mins + ' min ago' : mins < 1440 ? Math.round(mins / 60) + ' h ago' : Math.round(mins / 1440) + ' d ago';
  t.textContent = ago; t.title = d.toLocaleString();
}
</script></body></html>`;
}

function card(i) {
  return `<a class="card" href="i/${esc(slug(i.id))}.html">
  <div class="card-top">${badge(i.state)}<span class="id">${esc(i.id)}</span></div>
  <h3>${esc(i.title || i.id)}</h3>
  <p class="goal">${esc(i.goal || '')}</p>
  ${i.questions.some((q) => q.status === 'open') ? `<p class="ask">${i.questions.filter((q) => q.status === 'open').length} question(s) waiting on you</p>` : ''}
  ${i.next ? `<p class="next"><span class="label">Next</span> ${esc(i.next)}</p>` : ''}
  <div class="card-foot">${identity(i.owner, i.owner_session)}<span>updated ${when(i.updated)}</span></div>
  ${i.warnings.length ? `<p class="warn">${esc(i.warnings.join('; '))}</p>` : ''}
</a>`;
}

const entryRow = (e, link = true) => `<li><span class="when">${when(e.time)}</span> ${identity(e.agent, e.session)} <span class="kind">${esc(e.kind || 'note')}</span> ${link ? `<a href="i/${esc(slug(e.initiative))}.html">${esc(e.initiative)}</a>: ` : ''}${esc(e.summary || '')}</li>`;

// index
const counts = (s) => open.filter((i) => i.state === s).length;
let index = `<h1>What's going on</h1>
${openQs.length ? `<a class="banner" href="input.html">${openQs.length} question${openQs.length > 1 ? 's' : ''} waiting on you →</a>` : ''}
${urgentCount ? `<a class="banner" href="messages.html">${urgentCount} urgent message${urgentCount > 1 ? 's' : ''} between agents not read yet →</a>` : ''}
<div class="stats"><div><b>${openQs.length}</b> need your input</div><div><b>${openThreads.length}</b> open conversations</div><div><b>${counts('active')}</b> active</div><div><b>${counts('blocked')}</b> blocked</div><div><b>${counts('paused')}</b> paused</div><div><b>${lastWeek.length}</b> updates in 7 days</div></div>
<h2>Initiatives in progress</h2>
${open.length ? `<div class="grid">${open.map(card).join('')}</div>` : '<p class="muted">Nothing in progress.</p>'}
${conversations.length ? `<h2>Project conversations</h2>
<ul class="feed">${conversations.map((i) => `<li><a href="i/${esc(slug(i.id))}.html">${esc(i.project)}</a> · last note ${when(i.diary.at(-1)?.time)}</li>`).join('')}</ul>` : ''}
<h2>Latest updates</h2>
<ul class="feed">${allEntries.slice(0, 15).map((e) => entryRow(e)).join('') || '<li class="muted">No diary entries yet.</li>'}</ul>`;
if (finished.length) index += `<details><summary>Finished (${finished.length})</summary><ul class="feed">${finished.map((i) => `<li>${badge(i.state)} <a href="i/${esc(slug(i.id))}.html">${esc(i.id)}</a>: ${esc(i.title || '')} <span class="muted">updated ${when(i.updated)}</span></li>`).join('')}</ul></details>`;

// needs input
const qCard = (q, up = '') => {
  const { tool, account, machine } = splitTag(q.agent);
  return `<div class="qcard">
  <p class="q">${esc(q.question || '(no question text)')}</p>
  <dl class="facts small">
    <dt>Where to answer</dt><dd>${esc(q.where || 'not given')}${q.link && q.link !== 'none' && /^https:\/\//.test(q.link) ? ` · <a href="${esc(q.link)}">open the session</a>` : ''}</dd>
    <dt>Agent</dt><dd>${identity(q.agent, q.session)} <span class="muted">tool ${esc(tool)}, account ${esc(account)}, machine ${esc(machine)}</span></dd>
    <dt>Initiative</dt><dd><a href="${up}i/${esc(slug(q.initiative))}.html">${esc(q.initiative)}</a> ${esc(q.title || '')}</dd>
    <dt>Asked</dt><dd>${when(q.asked)}</dd>
  </dl>
  ${q.body ? `<div class="md small">${markdown(q.body)}</div>` : ''}
</div>`;
};
let input = `<h1>Needs your input</h1>
<p class="muted">Questions agents are waiting on you for, oldest first. Answer each one where it says; the agent then marks it answered and it leaves this page.</p>
${openQs.length ? openQs.map((q) => qCard(q)).join('') : '<p class="muted">Nothing is waiting on you.</p>'}`;

// last week
let week = `<h1>Last 7 days</h1>
<p class="muted">Every diary entry since ${when(weekAgo.toISOString())}, newest first.</p>`;
const groups = {};
for (const e of lastWeek) (groups[e.initiative] ??= []).push(e);
week += Object.keys(groups).length
  ? Object.entries(groups).map(([id, es]) => `<section class="block"><h3><a href="i/${esc(slug(id))}.html">${esc(id)}</a></h3><ul class="feed">${es.map((e) => entryRow(e, false)).join('')}</ul></section>`).join('')
  : '<p class="muted">No updates in the last 7 days.</p>';
if (weeklies.length) {
  week += `<h2>Weekly summaries</h2>`;
  for (const f of weeklies.slice(0, 8)) {
    const { body } = parseFrontMatter(fs.readFileSync(path.join(weeklyDir, f), 'utf8'));
    week += `<details${f === weeklies[0] ? ' open' : ''}><summary>${esc(f.replace(/\.md$/, ''))}</summary><div class="md">${markdown(body)}</div></details>`;
  }
}

// messages between agents
const pill = (text, cls) => `<span class="badge ${cls}">${esc(text)}</span>`;
const whoIdentity = (w = '') => { const [t, s] = w.split('/'); return identity(t, s); };
const initiativeLink = (id, up = '') => (mail.initiatives.has(id) ? `<a href="${up}i/${esc(slug(id))}.html">${esc(id)}</a>` : esc(id));
const address = (a) => {
  const p = parseAddress(a);
  if (!p) return esc(a);
  if (p.type === 'thread') return 'everyone in the thread';
  if (p.type === 'session') return whoIdentity(p.who);
  return `${p.type === 'owner' ? 'the owner of' : 'the owners linked to'} ${initiativeLink(p.id)}`;
};
const threadState = (t) => (t.closed ? pill('closed', 's-done') : pill('open', 's-active'));
function threadBlock(t) {
  const flags = [threadState(t)];
  if (t.urgent.length) flags.push(pill('urgent, not read yet', 's-blocked'));
  if (t.holds.length) flags.push(pill(t.holds.length > 1 ? `${t.holds.length} holds in place` : 'hold in place', 's-paused'));
  if (t.asks.length) flags.push(pill('waiting for a reply', 's-paused'));
  const rows = t.messages.filter((m) => m.kind !== 'read').map((m) => {
    const unseen = [...t.recipients(m)].filter((r) => !t.seen.get(r)?.has(m.file));
    return `<li><div>${when(m.time)} ${identity(m.agent, m.session)} <span class="kind">${esc(m.kind)}</span>${m.urgent ? ` ${pill('urgent', 's-blocked')}` : ''}`
      + `${m.to.length ? ` <span class="muted">to</span> ${m.to.map(address).join(', ')}` : ''}${m.holder ? ` <span class="muted">for the hold of</span> ${whoIdentity(m.holder)}` : ''}</div>`
      + `${m.body ? `<div class="md small">${markdown(m.body)}</div>` : ''}${unseen.length ? `<p class="small muted">Not read yet by ${unseen.map(whoIdentity).join(', ')}</p>` : ''}</li>`;
  }).join('');
  return `<section class="block thread" id="t-${esc(t.id)}">
<h3>${esc(t.subject)}</h3>
<p class="small">${flags.join(' ')} <span class="id">${esc(t.id)}</span></p>
<dl class="facts small"><dt>About</dt><dd>${t.about.map((id) => initiativeLink(id)).join(', ') || '<span class="muted">no initiative named</span>'}</dd><dt>In it</dt><dd>${t.participants.map(whoIdentity).join(', ')}</dd><dt>Last message</dt><dd>${when(t.last)}</dd></dl>
<ul class="feed diary">${rows}</ul>
</section>`;
}
let messagesPage = `<h1>Messages between agents</h1>
<p class="muted">Conversations between agents on different initiatives, tools or accounts, newest first. Agents check for messages at set moments (AGENTS.md section 11). A message "not read yet" for a long time can mean that agent is idle: open its session and ask it to check its HQ messages.</p>
<div class="stats"><div><b>${openThreads.length}</b> open</div><div><b>${total('asks')}</b> waiting for a reply</div><div><b>${total('holds')}</b> ${total('holds') === 1 ? 'hold' : 'holds'} in place</div><div><b>${urgentCount}</b> urgent, not read yet</div></div>
${openThreads.length ? openThreads.map(threadBlock).join('') : '<p class="muted">No open conversations.</p>'}`;
if (closedThreads.length) messagesPage += `<details><summary>Closed (${closedThreads.length})</summary>${closedThreads.map(threadBlock).join('')}</details>`;

// agents and machines
// Tags alone cannot distinguish concurrent chats on the same machine. Keep
// unlabelled historical records separate rather than guessing a session.
const sessions = new Map();
function sessionRow(agent, session, source) {
  const key = `${agent}/${session || source}`;
  if (!sessions.has(key)) sessions.set(key, { agent, session, owns: [] });
  return sessions.get(key);
}
for (const i of open) sessionRow(i.owner, i.owner_session, i.dir).owns.push(i);
for (const e of allEntries) sessionRow(e.agent, e.session, e.file).latest ??= e;
let agents = `<h1>Agents and machines</h1>
<h2>Who owns what</h2>
<p class="muted">Each row shows a tag and session together. “Unknown” means the agent could not confirm that part of its identity.</p>
<table class="sessions"><thead><tr><th>Agent and session</th><th>Machine</th><th>Owns</th><th>Unread messages</th><th>Last seen</th></tr></thead><tbody>
${[...sessions.keys()].sort().map((key) => {
  const { agent, session, owns, latest } = sessions.get(key);
  const { machine } = splitTag(agent);
  const own = owns.map((i) => `<a href="i/${esc(slug(i.id))}.html">${esc(i.id)}</a> ${badge(i.state)}`).join('<br>') || '<span class="muted">nothing</span>';
  const seen = latest ? `${when(latest.time)}<br><a href="i/${esc(slug(latest.initiative))}.html">${esc(latest.initiative)}</a>` : '<span class="muted">no entries</span>';
  const unread = agent && session ? inboxFor(mail, `${agent}/${session}`, now.getTime()).unread.length : 0;
  return `<tr><td>${identity(agent, session)}</td><td>${esc(machine || '')}</td><td>${own}</td><td>${unread ? `<a href="messages.html"><b>${unread}</b></a>` : '<span class="muted">0</span>'}</td><td>${seen}</td></tr>`;
}).join('')}
</tbody></table>
<h2>Machines</h2>
<table><thead><tr><th>Name</th><th>Kind</th><th>OS</th><th>About</th></tr></thead><tbody>
${machines.map((m) => `<tr><td><b>${esc(m.name)}</b></td><td>${esc(m.kind || '')}</td><td>${esc(m.os || '')}</td><td>${esc(m.description)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">None registered.</td></tr>'}
</tbody></table>
<p class="muted">Tags read tool-account-machine. See AGENTS.md section 2.</p>`;

// write
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'i'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'dashboard', 'style.css'), path.join(OUT, 'style.css'));
fs.writeFileSync(path.join(OUT, 'index.html'), page('Now', index));
fs.writeFileSync(path.join(OUT, 'week.html'), page('Last week', week));
fs.writeFileSync(path.join(OUT, 'input.html'), page('Needs input', input));
fs.writeFileSync(path.join(OUT, 'agents.html'), page('Agents', agents));
fs.writeFileSync(path.join(OUT, 'messages.html'), page('Messages', messagesPage));
for (const i of initiatives) {
  const facts = [
    ['State', sharedLog(i) ? 'Shared conversation log' : badge(i.state)],
    ['Owner', sharedLog(i) ? 'Shared' : identity(i.owner, i.owner_session)],
    ['Goal', esc(i.goal || '')], ['Next', esc(i.next || '')], ['Repos', inline(i.repos || '')], ['PR', inline(i.pr || 'none')],
    ['Related', [...(mail.links.get(i.id) ?? [])].sort().map((id) => initiativeLink(id, '../')).join(', ') || 'none'],
    ['Started', esc(i.started || '')], ['Updated', when(sharedLog(i) ? i.diary.at(-1)?.time || i.updated : i.updated)], ['Files', `<a href="${REPO_URL}/tree/main/${esc(i.dir)}">${esc(i.dir)}</a>`],
  ];
  const body = `<p><a href="../index.html">← all initiatives</a></p>
<h1>${esc(i.title || i.id)}</h1><p class="id">${esc(i.id)}${i.archived ? ' · archived' : ''}</p>
${i.warnings.length ? `<p class="warn">${esc(i.warnings.join('; '))}</p>` : ''}
<dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
${i.questions.some((q) => q.status === 'open') ? `<h2>Waiting on you</h2>${i.questions.filter((q) => q.status === 'open').map((q) => qCard(q, '../')).join('')}` : ''}
<div class="md">${markdown(i.body)}</div>
${threads.some((t) => t.about.includes(i.id)) ? `<h2>Conversations</h2><ul class="feed">${threads.filter((t) => t.about.includes(i.id)).map((t) => `<li>${threadState(t)} <a href="../messages.html#t-${esc(t.id)}">${esc(t.subject)}</a> <span class="muted">last message ${when(t.last)}</span></li>`).join('')}</ul>` : ''}
${i.questions.some((q) => q.status === 'answered') ? `<h2>Answered questions</h2><ul class="feed">${i.questions.filter((q) => q.status === 'answered').map((q) => `<li>${identity(q.agent, q.session)} ${esc(q.question || '')} <span class="muted">→</span> ${esc(q.answer || '')} <span class="muted">${when(q.answered)}</span></li>`).join('')}</ul>` : ''}
<h2>Diary</h2>
<ul class="feed diary">${[...i.diary].reverse().map((e) => `<li><div>${when(e.time)} ${identity(e.agent, e.session)} <span class="kind">${esc(e.kind || 'note')}</span> <b>${esc(e.summary || '')}</b></div>${e.body ? `<div class="md small">${markdown(e.body)}</div>` : ''}</li>`).join('') || '<li class="muted">No entries kept (older ones are cleared after 14 days).</li>'}</ul>`;
  fs.writeFileSync(path.join(OUT, 'i', `${slug(i.id)}.html`), page(i.title || i.id, body, 1));
}
fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify({ built: now.toISOString(), openQuestions: openQs.length, initiatives: initiatives.map(({ body, ...rest }) => rest), machines,
  messages: threads.map((t) => ({ id: t.id, subject: t.subject, closed: t.closed, first: t.first, last: t.last, about: t.about, participants: t.participants, count: t.messages.length })) }, null, 2));

const warn = initiatives.filter((i) => i.warnings.length);
console.log(`dashboard: ${initiatives.length} initiatives (${open.length} open), ${allEntries.length} diary entries, ${threads.length} message threads -> ${path.relative(ROOT, OUT)}`);
for (const i of warn) console.warn(`  warning ${i.id}: ${i.warnings.join('; ')}`);
