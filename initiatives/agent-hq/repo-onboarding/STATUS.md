---
title: Reporting across eleven repositories
goal: Make session reporting and independent Telegram notifications part of startup
state: active
owner: codex-unknown-mac36
owner_session: 9d0de9
repos: manishjain-py/agent-hq@main
last_commit: a368364
pr: none
started: 2026-12-13
updated: 2026-12-13T09:54:36Z
next: Confirm the post-merge checks and leave cloud permissions visible under Needs input.
---

# Reporting across eleven repositories

## Goal

Carry the shared reporting rules into new sessions without a manual reminder.

## Where it stands

Lab PR 80 merged at 353a9dcb and the clean mac36 lab checkout is current. Its two Telegram routes passed a non-sending check. All eleven remote guide checks passed. The rollout notes record installation evidence and rollback.

## Done

- Started the agreed eleven-repo rollout
- Enabled supervisor reporting, session tracking and access checks
- Published eight default-branch changes and tested cloud startup
- Cloud session can write to HQ main but cannot send Telegram (no sender credential, host not allowed)
- Verified local reporting and a genuine Claude cloud write
- Verified startup guidance across all eleven candidates and tested handoffs
- Verified Classroom startup checks for both Telegram destinations
- Codex cloud tested two repositories and found Telegram access blocked
- Classroom startup smoke test blocked by missing Telegram configuration
- Published and retested a private Codex cloud environment
- Kept repo names and project names in one history
- Verified native Gemini imports and clarified recovery guidance
- Tested all eleven Gemini startup paths and Windows line endings on the app
- App and Content Lab checks passed on the revised changes
- Matched Telegram proxy handling to existing project senders
- Merged the app reporting changes and scheduled startup protection
- Required the actual sender to work before checking network access
- All eleven repositories now carry reporting guidance on their default branches

## Next steps

Confirm the post-merge checks and leave cloud permissions visible under Needs input.

## Blockers and questions for Manish

No unanswered design questions. Only verified environments count as ready.

## Links

- [Rulebook](../../../AGENTS.md)
