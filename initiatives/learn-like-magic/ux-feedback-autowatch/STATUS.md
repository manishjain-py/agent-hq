---
title: UX Feedback auto-watch
goal: Answer each UX team report on the UX Feedback page with a fix run, until Manish asks to stop
state: active
owner: code-unknown-mac36
owner_session: ncg1f3
repos: manishjain-py/learnlikemagic-admin@main, manishjain-py/learnlikemagic@main
last_commit: none
pr: https://github.com/manishjain-py/learnlikemagic/pull/626
related: learn-like-magic/admin-split
started: 2026-12-13
updated: 2026-12-19T07:24:41Z
next: Watch the page; one report's preview waits on the UX team's check
---

# UX Feedback auto-watch

## Goal

Manish's standing ask since 2026-10-23: keep the auto-watch running until he explicitly asks to stop it. A
long-running Claude Code controller on mac36 watches the UX Feedback page, starts an `address-ux-feedback` run
when the UX team writes, tends each run and helper session, puts Manish's questions to him one at a time, and
hands off to a fresh controller before its context or the account's weekly usage runs out.

## Where it stands

`ux-feedback-controller-66` (session `ncg1f3`) took over this entry on 2026-12-19 from owner session `c06cbf`
(`ux-feedback-controller-62`), working from `ux-feedback-controller-65`'s written hand-off (PR 626, comment
7857519890), on Manish's answer a to the takeover question: each new controller now takes over this entry itself
after the written hand-off. The controller runs on mac36 from the admin repo; its page watcher, weekly-usage loop
and PR 626 poll run as background jobs in its session. No UX run or helper session is live. One report's preview
waits on the UX team's check, and the team's approval brings a build run. The controller also orders the shared
heavy-step lock on mac36 for other initiatives (the admin split asks it before each heavy step). The watch keeps no
branch of its own (`last_commit: none`); fixes go through each run's own pull request. The detailed record stays
on PR 626 in the private product repo; this file holds only a public summary.

## Done

1. 2026-12-18: the watch resumed on Manish's word; one report's first pass posted a preview for the UX team.
2. 2026-12-18: the UX skills' lessons merged (admin repo PR 18).
3. 2026-12-19: `ux-feedback-controller-66` started from the written hand-off; both reporting paths checked; Manish
   answered the takeover question (a).
4. 2026-12-19: heavy-step goes given on mac36 for the admin split (six admin page checks, one full app test gate).

## Next steps

1. Watch the page and start a fix run for new UX team reports, or a build run when the team approves a preview.
2. Order mac36's heavy-step lock for the other initiatives that ask.
3. Fold the takeover rule (Manish's answer a) and the night's other lessons into the controller skill with its next
   lessons update.
4. Hand off to a fresh controller before the context or the weekly usage runs out.

## Blockers and questions for Manish

- None open.

## Links

- Records and hand-offs: PR 626 in `manishjain-py/learnlikemagic` (private).
- Controller skill: `.claude/skills/ux-feedback-controller` in `manishjain-py/learnlikemagic-admin` (private).
