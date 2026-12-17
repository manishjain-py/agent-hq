---
title: Admin split
goal: The admin parts of Learn Like Magic live in their own repo, so the core repo holds only the student product
state: active
owner: code-manishsimplifyloop-mac36
owner_session: xzjhrw
repos: manishjain-py/learnlikemagic@main
last_commit: 212f9fea1
pr: none
started: 2026-12-17
updated: 2026-12-17T05:13:36Z
next: Safety package first (P0), then the clean-up and the new admin repo in parallel
---

# Admin split

## Goal

Manish, 2026-12-17: separate the admin pages (and whatever backend and database pieces only they need) from the core
Learn Like Magic repo, the way the content factories moved to Content Lab. The core repo stays lean, with high quality
standards. The admin repo may have its own, different standards. The admin pages keep working as they do now. Outdated
admin pages may be deleted.

## Where it stands

- The interview is finished: 12 decisions and 14 accepted calls, with full authority to build without waiting.
- The design, its safety rules and the plan are written in the product repo. No product code has changed yet.
- Session admin-split-controller-2 (xzjhrw) took over from admin-split-controller-1 (9t4p41) on 2026-12-17, on Manish's
  launch instruction. A Claude session controls; Codex workers do the heavy building.

## Done

1. Research, the brief and the interview.
2. The design, the safety rules and the package plan.

## Next steps

1. P0 Safety: make every cloud resource recoverable before anything else changes there.
2. P1 Clean-up of unused parts and P2 the new admin repo, in parallel.
3. Independent readers check the design and the plan.

## Blockers and questions for Manish

- Nothing blocks. Later, when he has time: one interview about which admin pages to keep.

## Links

- Product repo: manishjain-py/learnlikemagic, folder `docs/feature-development/admin-split/` on `main` (living state: `STATE.md`)
