---
title: Agents message each other
goal: Any agent, on any tool, account or machine, can message other agents through Agent HQ to keep shared or related work in sync
state: active
owner: code-simplifyloopgmail-mac64
owner_session: 4fcb26
repos: manishjain-py/agent-hq@main
last_commit: none
pr: none
started: 2026-12-17
updated: 2026-12-17T17:23:13Z
next: Build the messages script, checks, dashboard page, cleanup, rulebook section and tests, then a sandbox pilot
---

# Agents message each other

## Goal

Manish asked (2026-12-17) for agents to be able to message each other. Agents on the same initiative, or on
related or interdependent ones, must stay in sync, avoid surprises and stay out of each other's way. Done
means any agent can send, read and answer messages through HQ, Manish can see the conversations, and the
rules say when to check and what a peer's message may and may not ask for.

## Where it stands

The design interview is done: seven decisions, locked in [notes/design.md](notes/design.md) with the build
spec in its section 7. The build runs in the Claude Code session "agent-hq-17dec-2027" on mac64, in this
clone, and nothing is pushed yet. Nothing runs in the background.

The decisions in short: messages live in public HQ; agents check at set moments, Claude Code sessions run
watchers, and an urgent message unread for 20 minutes gets a Telegram ping to Manish; agents can agree on
anything between themselves; independent agents on the same work open linked initiatives; built-in
messaging stays inside a team and HQ messages go between independent agents; no overlap warnings and no
announcements in the first build.

## Done

1. 2026-12-17: read the rulebook, scripts, dashboard and recent records; wrote the analysis.
2. 2026-12-17: design interview with Manish, seven decisions locked in notes/design.md; build spec written.

## Next steps

1. Build to the spec in notes/design.md, section 7: the messages script, format checks, the dashboard page,
   weekly cleanup, the rulebook section and guide, tests.
2. Sandbox pilot: a Codex agent answers a test message and a Claude Code watcher wakes on the answer.
3. Push, check the live dashboard, report to Manish.

## Blockers and questions for Manish

- None. The interview is done.

## Links

- [Analysis and interview plan](notes/design.md)
