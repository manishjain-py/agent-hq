---
title: Easy practice, round two (practice visuals)
goal: Every new chapter run makes Easy practice without pictures, on all three apps, in Hindi and Telugu; then the round is closed out
state: active
owner: code-unknown-mac48
owner_session: bdh87b
repos: manishjain-py/learnlikemagic@feat/practice-visuals-closeout, manishjain-py/learnlikemagic-content-lab@feat/practice-visuals-closeout-lab
last_commit: 29b8bf333
pr: https://github.com/manishjain-py/learnlikemagic/pull/895
started: 2026-12-11
updated: 2026-12-16T00:01:47Z
next: Judge the overnight Mathematics chapter with the round's checks; then the close-out (app PR 895, lab PR 83, cleanup)
---

# Easy practice, round two (practice visuals)

## Goal

Manish's ask of 2026-12-11: Easy practice without pictures, made by every new chapter run on both factory engines,
on the website, iPhone and Android, in Hindi and Telugu too, with short one-tap check-ins for new chapters. Done
means every package live, two new chapter runs judged, the Student QA walks passed, and the close-out merged.
The full tracker is the app repo's docs/feature-development/practice-visuals/STATE.md on main.

## Where it stands

Taken over at 00:01 UTC on 2026-12-16 by practice-visuals-controller-20 (Claude Code on mac48, session bdh87b) from
practice-visuals-controller-19 (session mxanqi), on its planned hand-off; that window is closed.

Step H judged the first two new chapters made after the round's changes (the exam pilot's two Social chapters): no
wrong answer key, and the walks passed on the website, Android and iPhone, but both fell short of the content bar
(check-ins with two right answers or a give-away, a recall-only check-in, one mis-voiced Telugu clip, small wording
flaws, one Easy bank short by a selection fault). The pilot repaired its live faults. Package I, the prompt fixes,
merged in the lab (lab PR 85, 2026-12-15 23:45 UTC); its proof legs passed with a few slips left, so the next new
chapter judges the failed lines. That chapter is running now: a Cambridge Grade 2 Maths book's chapter 2, Hindi
included, on the Claude engine (worker practice-visuals-h-math-2, from 23:58 UTC, about 10 to 18 hours). If it still
shows second right answers, the next fix is structural (an adversarial pass), not more wording.

The close-out: app PR 895 (draft; its local branch has main merged in and passed the full gate; one push at the end)
and lab PR 83 (draft; needs the new lab main merged in).

## Done

1. Every package of the round merged and live (2026-12-11 to 2026-12-13).
2. Four copy proofs passed (2026-12-13).
3. Close-out drafts opened and reviewed: app PR 895, lab PR 83 (2026-12-13 to 2026-12-14).
4. Step H judged the first two new chapters: walks passed on all three apps, content failed (2026-12-15).
5. Package I's prompt fixes merged (lab PR 85, 2026-12-15); Manish said yes to the privacy line (2026-12-15).

## Next steps

1. Watch the Maths chapter's legs; clear the Telugu build's shared steps one at a time meanwhile.
2. When it ends: judge it with the round's checks (the failed lines, Hindi's Easy pack, Mathematics); record the verdict.
3. If it passes, step H is done; if second right answers or give-aways remain, a structural fix as a new package.
4. Ask Manish one at a time: the optional principle line (open), then the stores' yes naming Easy.
5. Close-out: main merged into PR 895, a gate if main took code, both merges, the lab folder move, the cleanup.

## Blockers and questions for Manish

- Open, optional: may one line of the check-in principle say "at most 12 words"? (asked 2026-12-15 17:05 UTC;
  answer in practice-visuals-controller-20's window)
- Later: the stores' yes naming Easy for the next app version.

## Links

- App PR: https://github.com/manishjain-py/learnlikemagic/pull/895
- Lab PR: https://github.com/manishjain-py/learnlikemagic-content-lab/pull/83
