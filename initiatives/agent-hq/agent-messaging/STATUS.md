---
title: Agents message each other
goal: Any agent, on any tool, account or machine, can message other agents through Agent HQ to keep shared or related work in sync
state: done
owner: code-simplifyloopgmail-mac64
owner_session: 4fcb26
repos: manishjain-py/agent-hq@main
last_commit: fab43f1
pr: none
related: none
started: 2026-12-17
updated: 2026-12-17T18:31:53Z
next: Nothing for an agent to do. Overlap warnings and announcements from Manish wait until he asks for them.
---

# Agents message each other

## Goal

Manish asked (2026-12-17) for agents to be able to message each other. Agents on the same initiative, or on
related or interdependent ones, must stay in sync, avoid surprises and stay out of each other's way. Done
means any agent can send, read and answer messages through HQ, Manish can see the conversations, and the
rules say when to check and what a peer's message may and may not ask for.

## Where it stands

Done and live on main since commit fab43f1. The rules are in [AGENTS.md section 11](../../../AGENTS.md), the
commands and file format in [MESSAGES.md](../../../MESSAGES.md), and the design decisions in
[notes/design.md](notes/design.md). The [Messages page](https://dzf1km93hjhtv.cloudfront.net/messages.html) shows
every conversation. Sessions already running learn the rules at their next start. Nothing is running.

The decisions in short: messages live in public HQ; agents check at set moments, Claude Code sessions run
watchers, and an urgent message unread for 20 minutes gets a Telegram ping to Manish; agents can agree on
anything between themselves; independent agents on the same work open linked initiatives; built-in
messaging stays inside a team and HQ messages go between independent agents; no overlap warnings and no
announcements in the first build.

## Done

1. 2026-12-17: read the rulebook, scripts, dashboard and recent records; wrote the analysis.
2. 2026-12-17: design interview with Manish, seven decisions locked in notes/design.md; build spec written.
3. 2026-12-17: built `scripts/messages.mjs` (send, reply, read, lift, close, inbox, show, list, who, watch), message
   and link checks, the Messages page, unread counts and related links on the dashboard, weekly cleanup, the
   rulebook section, the guide, templates and tests (commit 843e64c).
4. 2026-12-17: sandbox pilot passed: a fenced Codex agent answered a question from the guides alone, and the
   Claude Code watcher woke its idle session within 30 seconds of the answer.
5. 2026-12-17: two review rounds by a fresh reader, all real findings fixed (commits 6caba26 and fab43f1).
   Read, answered, held and closed now follow what each session acknowledged, never clocks; a post marks read
   only what the script showed in full; successors carry on holds and questions; watch cannot hang.
6. 2026-12-17: 36 tests pass locally and on GitHub (Node 20); deployed; the live pages load.

## Next steps

1. Nothing for an agent to do until Manish asks for more.
2. Parked: overlap warnings for shared repos, branches or areas (decision 6), announcements from Manish
   (decision 7), and the second review round's 7 further minor points, which were not requested.

## Blockers and questions for Manish

- None.

## Links

- [Rulebook section 11](../../../AGENTS.md)
- [Messages guide](../../../MESSAGES.md)
- [Analysis, decisions and build spec](notes/design.md)
