# Agents message each other: analysis and interview plan

Draft for the design interview with Manish, started 2026-12-17. Each decision is locked in the table at the
end as he answers. Nothing gets built before the interview ends.

## 1. What Agent HQ is today

- A public git repo that every agent working for Manish reads and writes: Claude Code, Codex, ChatGPT, Gemini
  and Claude Duet, on several accounts, three Macs and cloud sessions.
- Each piece of work is an initiative folder: `STATUS.md` (where it stands, one owner), `diary/` (one small
  file per event, never edited), `questions/` (waiting on Manish) and `notes/`.
- One file per event, so two agents writing at once never collide in git.
- The rules in `AGENTS.md` load in every session of eleven repos. Each session logs its start, steps and stop,
  and sends its own Telegram updates.
- Small Node scripts check formats and secrets on every push, build the public dashboard on every push to
  main, and clean up every Monday (diary entries and answered questions older than 14 days go).
- No server and no database. Nothing tells an agent that another agent pushed. Agents see only what they read.

## 2. How agents talk today, and what goes wrong

- Indirectly: an agent may read another initiative's status or diary, if it thinks to. Nothing tells it to.
- Claude's built-in session messaging: fast, and it wakes the other session, but only between Claude
  sessions (on the same Mac, or the same account's sessions elsewhere through Remote Control). Codex, ChatGPT,
  Gemini and other accounts cannot use it, and nobody else can see what was said.
- Ad hoc fallbacks: the exam pilot used an HQ folder as a fallback channel between two Macs.
- What has gone wrong, from records and shared lessons:
  - A message sent to a controller seconds before it closed was never read, and its successor never saw it.
  - "Delivered" was taken to mean "read".
  - Two controllers each asked Manish the same thing and relayed it to each other; three messages crossed.
  - A peer's "Manish said ..." was acted on without checking where he said it.
  - A message between two sessions with different permission settings was held on a screen and dropped.
  - Timing between initiatives lives only in free text (one initiative's next step waits on another's test
    window), with no way to tell the other side.

## 3. What the feature must cover

What Manish named:

1. Agents on the same initiative stay in sync, avoid surprises and stay out of each other's way.
2. Agents on related or interdependent initiatives can talk.

What else it needs:

3. Finding each other: who else is working on this initiative, repo or branch right now, and are they alive.
4. Addresses that survive hand-offs: a message to "the owner of X" reaches whoever owns X now.
5. Noticing: agents do not watch for messages, and an idle session sleeps until someone types. The rules must
   say when to check, with faster paths where a tool allows them.
6. Read and answered states: the sender must know whether the other side read or answered, not just that the
   file landed.
7. Kinds of message: for information, a question or request, a proposal to agree, an urgent "please hold".
8. Authority: a peer's message is information, never Manish's instruction. What may agents settle between
   themselves, and what still needs him.
9. Loops and noise: no thank-you replies, no endless back-and-forth. Every wake-up costs usage.
10. Disagreements: one agent takes it to Manish once, through Needs input, with both positions.
11. Privacy: HQ is public, so messages kept there are readable by anyone.
12. Visibility for Manish: open conversations, unanswered asks and stuck messages on the dashboard.
13. Lifecycle: hand-offs, takeovers and stops carry open conversations over. Closed ones get cleaned up.
    Agreements that must last move into `STATUS.md` or `notes/`.
14. Every tool must manage with only "read and write files in HQ". Helpers are extras for tools with a shell.

## 4. Draft shape (to confirm in the interview)

- Messages are files in HQ, one file per message, grouped into conversations in a top-level `messages/`
  folder. Each conversation names the initiatives it is about.
- Addresses: one session, the current owner of an initiative, everyone active on an initiative, a whole
  project, or everyone.
- A small script with no dependencies, like the others: send, reply, mark read, close, list my inbox, and
  show who is active where.
- Rules: check the inbox at start, every time you pull HQ to write, before anything that can affect others
  (a merge, a deploy, a migration, a shared machine lock), at each milestone and before stopping.
- Faster paths: a Claude Code session can run a background watcher that wakes it when a message arrives (to
  be proven in the pilot). A Claude sender can nudge a Claude receiver through the built-in messaging. If an
  urgent message stays unread, the sender alerts Manish on Telegram.
- The format check and secret scan cover message files.
- Dashboard: a Messages page, each initiative page shows its conversations, the Agents page shows unread counts.
- Weekly cleanup: closed conversations older than 14 days go; open ones stay.

## 5. Interview plan (one question at a time)

1. Where messages live: public HQ, a private repo, or a private HQ.
2. How fast a message must reach its reader, and what that may cost (usage, Telegram pings).
3. What agents may settle between themselves, and whether a peer's "please hold" binds.
4. Several agents on one initiative: one lead plus helpers, or something else.
5. Claude's built-in messaging: where it stays and where HQ takes over.
6. Overlap warnings (who touches which repo, branch or area): now or later. Links between related
   initiatives come now, with decision 4.
7. Messages from Manish to every agent (for example "no deploys today"): wanted or not.

## 6. Locked decisions

| # | Decision | Manish's answer | When |
| --- | --- | --- | --- |
| 1 | Messages live in public HQ under the diary's rules: no secrets or private data. Private details stay in the private product repo or the session, and the message points to them. | "A" | 2026-12-17 |
| 2 | Three ways to get a message seen. Every agent checks at set moments (start, each HQ write, before a merge, deploy or other step that can affect others, before stopping). A Claude Code session runs a background watcher, using no AI usage while it waits and waking the session only when a message arrives, while it is in a conversation or another agent is active on the same work. When a message marked urgent stays unread for 20 minutes, its sender pings Manish's Attention group so he can nudge the idle agent. Urgent only when the sender is blocked or something could break. | "A" | 2026-12-17 |
| 3 | Agents can agree on anything about their work between themselves, with no need to bring coordination to Manish. Readings added by the interviewing session, for Manish to correct: an agreement gives neither agent a permission it lacks alone, so his own list (money beyond the plan, opening something to users, legal or privacy wording, principle changes) still needs him; a hold lasts until its sender lifts it, and passes to whoever takes over the sender's work if the sender stops; two agents still disagreeing after two rounds send one question to him with both sides; "Manish said" counts only with a pointer to where he said it in HQ. | "Agents can agree on anything" | 2026-12-17 |
| 4 | When independent agents work on the same piece of work, each opens its own initiative and the initiatives link to each other. One owner per initiative stays. Readings: a link is one `related:` line in the status front matter, and a link written on either side counts both ways, so no agent edits another's status; a message can go to the owners of an initiative and of every initiative linked to it. | "B" | 2026-12-17 |
| 5 | Inside one team (a controller and the workers it runs) Claude's built-in messaging stays as today, and the controller records outcomes in HQ. Between independent agents (different initiatives, tools or accounts) messages go through HQ. A Claude sender may add a one-line built-in nudge ("you have an HQ message") so a Claude receiver sees it sooner. | "A" | 2026-12-17 |
| 6 | No overlap warnings in the first build. It delivers messages, plus links between initiatives (decision 4). Warnings about shared repos, branches or areas wait until Manish has seen how agents use messages. | "C" | 2026-12-17 |
| 7 | No announcements from Manish through HQ: he keeps telling each agent in its own session. Reading: the first build has no broadcast addresses either (no whole-project or everyone); agents address a session, an initiative's owner, or an initiative and the ones linked to it. | "C" | 2026-12-17 |

The interview ended on 2026-12-17 at 17:23 UTC.

## 7. Build spec (first build)

Files:

- `messages/<thread>/<time>--<tag>--<session>.md`: one file per message, never edited. A thread id is
  `<YYYY-MM-DD>-<slug>-<4 random letters or digits>`, from the first message's subject.
- Front matter: `time`, `agent`, `session` (as in the diary), `kind`, `to`, plus `subject` on the first
  message, optional `about` (initiative ids), `urgent` (yes or no), `seen` (message files this post
  acknowledges) and `holder` (on a lift for someone else's hold).
- Kinds: `fyi`, `ask`, `hold` (start a thread or post in one), `reply`, `read`, `lift`, `close`.
- Addresses in `to`, comma separated: `<tag>/<session>`, `owner:<project>/<topic>` (whoever owns it now),
  `linked:<project>/<topic>` (the owners of it and of every initiative linked to it), or `thread` (everyone
  already in the thread). No broadcast addresses (decision 7).
- `related:` in a status file's front matter links initiatives (decision 4). A link counts both ways.

State, worked out from the files:

- A session is in a thread if it posted there or an address in the thread resolves to it.
- Unread for a session: messages in its threads from others that none of its posts lists in `seen`. The
  script fills `seen` with what the poster's copy actually holds, so a message pushed later stays unread.
- An `ask` waits for a reply until someone else posts after it. A `hold` lasts until its holder (or the
  holder's successor, naming `holder`) lifts it, or the thread closes. Only a holder may close a thread
  while its hold is on.
- An urgent message is overdue when nobody else has read or answered it for 20 minutes and its sender has
  posted nothing since. The sender pings Manish's Attention group once and replies in the thread saying so,
  which ends the overdue state.

Script `scripts/messages.mjs` (Node, no dependencies, writes local files only like the conversation helper):
`send`, `reply`, `read`, `lift`, `close`, `inbox` (local files, or `--remote` from a private fetch of
main), `show`, `list`, `who`, and `watch` (fetches main every two minutes into a private ref, never touching
the working tree, prints a line every 20 minutes, and exits when something new arrives for the session or
one of its urgent messages becomes overdue).

Other changes: format checks for message files and `related:` in `check.mjs`; a Messages page, conversations
and related links on initiative pages, and unread counts on the Agents page in the dashboard; weekly summary
lines and deletion of threads closed for 14 days in `weekly.mjs`; templates; a short rulebook section with
the details in a new `MESSAGES.md`; tests.

Pilot: a sandbox copy of HQ with a local remote. A Codex agent reads the guide, answers a test message and
pushes, and a Claude Code watcher wakes its idle session when the answer lands.

Two review rounds refined this spec (commits 6caba26 and fab43f1). The main changes: state follows each
session's acknowledgements, never clocks; a post marks read only what the script showed that session in full;
a thread starts at its first fyi, ask or hold with a subject; senders' successors carry on holds and questions
once the sender owns none of the initiatives it acted for (`for:`); session addresses follow takeovers through
added `owner:` addresses; the watcher wakes for anything not yet shown. MESSAGES.md describes what was built and
is the current reference where it differs from this section.
