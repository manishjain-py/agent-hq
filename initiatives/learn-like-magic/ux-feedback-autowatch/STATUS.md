---
title: UX Feedback auto-watch
goal: Answer each UX team report on the UX Feedback page with a fix run, until Manish asks to stop
state: active
owner: code-unknown-mac36
owner_session: c06cbf
repos: manishjain-py/learnlikemagic@main
last_commit: 013a1c1
pr: https://github.com/manishjain-py/learnlikemagic/pull/626
started: 2026-12-13
updated: 2026-12-13T16:53:06Z
next: PR 893's full gate at about 19:30 UTC, after two sign-in PRs merge
---

# UX Feedback auto-watch

## Goal

Manish's standing ask since 2026-10-23: keep the auto-watch running until he explicitly asks to stop it. A
long-running Claude Code controller on mac36 watches the UX Feedback page, starts an `address-ux-feedback` run
when the UX team writes, tends each run and helper session, puts Manish's questions to him one at a time, and
hands off to a fresh controller before its context or the account's weekly usage runs out.

## Where it stands

`ux-feedback-controller-62` (this owner session) handed off at 16:52 UTC on 2026-12-13 to `ux-feedback-controller-63`
on mac36; until Manish answers the open question, the owner fields stay as they are and the new controller
adds notes. Its page
watcher, weekly-usage loop and PR 626 poll run as background jobs in that session. No UX run is live; one helper session,
`uxf-skill-lessons-42`, tends the lessons PR 893 (draft) for the controller's skills; the page's waiting list is empty and the shared heavy-step lock is free. The iPhone store release
1.6.2 carried no UX fix that waited, so no release run was needed. The detailed record (runs, merges, hand-offs) stays on PR 626 in the private
product repo; this file holds only a public summary.

## Done

1. 2026-12-13: preflight and its self-test passed; the shared checkout fast-forwarded to `dd8c098`.
2. 2026-12-13: watcher and loops armed; start record posted on PR 626; one routine Telegram line delivered.

## Next steps

1. Watch the page and start a fix run for new UX team reports.
2. Tend PR 893: its tests and full gate on the controller's go, after two sign-in gates; the merge waits for Manish's answer to the open question.

## Blockers and questions for Manish

- Open since 13:50 UTC on 2026-12-13: may each new UX controller take over this entry by itself after the hand-off? (questions/2026-12-13T135003Z--code-unknown-mac36--c06cbf.md)

## Links

- Records and hand-offs: PR 626 in `manishjain-py/learnlikemagic` (private).
- Controller skill: `.claude/skills/ux-feedback-controller` in that repo.
