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
updated: 2026-12-17T17:15:17Z
next: Design interview with Manish, one question at a time, then build
---

# Agents message each other

## Goal

Manish asked (2026-12-17) for agents to be able to message each other. Agents on the same initiative, or on
related or interdependent ones, must stay in sync, avoid surprises and stay out of each other's way. Done
means any agent can send, read and answer messages through HQ, Manish can see the conversations, and the
rules say when to check and what a peer's message may and may not ask for.

## Where it stands

Read-in done. The analysis, the interview plan and the locked decisions are in [notes/design.md](notes/design.md).
The design interview runs in the Claude Code session "agent-hq-17dec-2027" on mac64 and is on question 7, the last.
Decisions so far: messages live in public HQ; checks at set moments, watchers for Claude Code and a Telegram ping for urgent unread messages; agents can agree on anything between themselves; independent agents on the same work open linked initiatives; built-in messaging inside a team, HQ messages between independent agents; no overlap warnings in the first build. Nothing is built yet and nothing runs in the background.

## Done

1. 2026-12-17: read the rulebook, scripts, dashboard and recent records; wrote the analysis.

## Next steps

1. Finish the design interview and lock each decision in notes/design.md.
2. Build: message files, a messages script, format checks, a dashboard page, weekly cleanup, a rulebook section, tests.
3. Pilot with two real sessions on different tools.

## Blockers and questions for Manish

- The design interview (see Needs input).

## Links

- [Analysis and interview plan](notes/design.md)
