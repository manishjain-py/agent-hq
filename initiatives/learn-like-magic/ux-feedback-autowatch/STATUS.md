---
title: UX Feedback auto-watch
goal: Answer each UX team report on the UX Feedback page with a fix run, until Manish asks to stop
state: active
owner: code-unknown-mac36
owner_session: c06cbf
repos: manishjain-py/learnlikemagic@main
last_commit: dd8c098
pr: https://github.com/manishjain-py/learnlikemagic/pull/626
started: 2026-12-13
updated: 2026-12-13T13:38:11Z
next: Arm the page watcher, the usage loop and the PR 626 poll
---

# UX Feedback auto-watch

## Goal

Manish's standing ask since 2026-10-23: keep the auto-watch running until he explicitly asks to stop it. A
long-running Claude Code controller on mac36 watches the UX Feedback page, starts an `address-ux-feedback` run
when the UX team writes, tends each run and helper session, puts Manish's questions to him one at a time, and
hands off to a fresh controller before its context or the account's weekly usage runs out.

## Where it stands

`ux-feedback-controller-62` started at 13:38 UTC on 2026-12-13 after an account switch, from the newest hand-off
on the product repo's PR 626. No UX run or helper session is live, the page's waiting list is empty and the
shared heavy-step lock is free. The detailed record (runs, merges, hand-offs) stays on PR 626 in the private
product repo; this file holds only a public summary.

## Done

1. 2026-12-13: preflight and its self-test passed; the shared checkout fast-forwarded to `dd8c098`.

## Next steps

1. Arm the page watcher, the usage loop and the PR 626 poll; post the start record on PR 626.

## Blockers and questions for Manish

- None open.

## Links

- Records and hand-offs: PR 626 in `manishjain-py/learnlikemagic` (private).
- Controller skill: `.claude/skills/ux-feedback-controller` in that repo.
