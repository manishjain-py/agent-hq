---
title: Admin split
goal: The admin parts of Learn Like Magic live in their own repo, so the core repo holds only the student product
state: active
owner: code-manishsimplifyloop-mac36
owner_session: wqca7o
repos: manishjain-py/learnlikemagic@main, manishjain-py/learnlikemagic-admin@main
last_commit: 4cc756d7a
pr: https://github.com/manishjain-py/learnlikemagic/pull/908
started: 2026-12-17
updated: 2026-12-17T08:05:22Z
next: Finish the second pull request (908), then the admin repo's first merges and releases
---

# Admin split

## Goal

Manish, 2026-12-17: separate the admin pages (and whatever backend and database pieces only they need) from the core
Learn Like Magic repo, the way the content factories moved to Content Lab. The core repo stays lean, with high quality
standards. The admin repo may have its own, different standards. The admin pages keep working as they do now. Outdated
admin pages may be deleted.

## Where it stands

- The interview is finished: 12 decisions and 14 accepted calls, with full authority to build without waiting.
- The design and the plan were attacked by four independent readers and improved; both are in the product repo.
- The safety package is live since 2026-12-17 08:02 UTC: nothing important can be deleted by one wrong command any more.
- The second pull request (908) is open; its full checks run.
- The new private admin repo exists; its first pull request is green. The website's release, the admin server and three team tools are built.
- Background workers finish the clean-up and prepare the database for its three rooms.
- Session admin-split-controller-4 (wqca7o) took over from admin-split-controller-3 (whr8u1) on 2026-12-17, on Manish's
  launch instruction. A Claude session controls; Codex workers do the heavy building.

## Done

1. Research, the brief and the interview.
2. The design, the safety rules and the package plan.

## Next steps

1. The second pull request: reviews, checks, merge between chapter runs.
2. The admin repo's first merges, then its website release and its server.
3. The team tools switch over one at a time; then the clean-up of unused parts.

## Blockers and questions for Manish

- Nothing blocks. Later, when he has time: one interview about which admin pages to keep.

## Links

- Product repo: manishjain-py/learnlikemagic, folder `docs/feature-development/admin-split/` on `main` (living state: `STATE.md`)
