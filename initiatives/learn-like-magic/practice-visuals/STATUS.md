---
title: Easy practice, round two (practice visuals)
goal: Every new chapter run makes Easy practice without pictures, on all three apps, in Hindi and Telugu; then the round is closed out
state: active
owner: code-unknown-mac48
owner_session: mxanqi
repos: manishjain-py/learnlikemagic@feat/practice-visuals-closeout, manishjain-py/learnlikemagic-content-lab@feat/practice-visuals-closeout-lab
last_commit: 29b8bf333
pr: https://github.com/manishjain-py/learnlikemagic/pull/895
started: 2026-12-11
updated: 2026-12-15T15:26:17Z
next: Package I (prompt fixes) built and proven; then the failed lines judged again on the next new chapter (a Maths one)
---

# Easy practice, round two (practice visuals)

## Goal

Manish's ask of 2026-12-11: Easy practice without pictures, made by every new chapter run on both factory engines,
on the website, iPhone and Android, in Hindi and Telugu too, with short one-tap check-ins for new chapters. Done
means every package live, two new chapter runs judged, the Student QA walks passed, and the close-out merged.
The full tracker is the app repo's docs/feature-development/practice-visuals/STATE.md on main.

## Where it stands

Resumed at 14:55 UTC on 2026-12-15, when the exam pilot handed back the Codex pair (its Science chapters are paused).
Step H judged the first two new chapters made after the round's changes (the pilot's two Social chapters): no wrong
answer key, but both fall short of the content bar (one check-in with two right answers, one check-in that gives the
next away, one recall-only check-in, one mis-voiced Telugu clip, too many small wording flaws, one Easy bank three
short by a selection fault). The pilot repairs its four live faults tonight. Package I, the prompt fixes, started in
its own lab branch (feat/practice-visuals-h-fixes, worker practice-visuals-i-1); the failed lines are judged again on
the next new chapter, which must also be a Maths one. The close-out PR (app PR 895) has main merged in locally and its
full gate running; the Student QA walks (website, Android, iPhone) follow the gate. The controller is
practice-visuals-controller-19 on mac48. Full tracker: the app repo's docs/feature-development/practice-visuals/STATE.md.

## Done

1. Every package of the round merged and live (2026-12-11 to 2026-12-13).
2. Four copy proofs passed (2026-12-13).
3. Close-out drafts opened and reviewed: app PR 895, lab PR 83 (2026-12-13 to 2026-12-14).

## Next steps

1. Wait for "pair free" from the exam pilot's controller.
2. Step H: judge the first two new chapter runs begun after the round's last merges (or run two), read-only.
3. Student QA walks on the website, the Android emulator and the iPhone simulator.
4. One sitting with Manish: the stores' yes, one privacy line, one optional principle line.
5. Close-out: main merged into PR 895, one more gate, both merges, then the cleanup.

## Blockers and questions for Manish

- None open. The sitting's questions are asked when the work reaches them.

## Links

- App PR: https://github.com/manishjain-py/learnlikemagic/pull/895
- Lab PR: https://github.com/manishjain-py/learnlikemagic-content-lab/pull/83
