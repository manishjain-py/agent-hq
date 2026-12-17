---
title: Admin split
goal: The admin parts of Learn Like Magic live in their own repo, so the core repo holds only the student product
state: active
owner: code-manishsimplifyloop-mac36
owner_session: 0igde9
repos: manishjain-py/learnlikemagic@main, manishjain-py/learnlikemagic-admin@main
last_commit: 07326e9a7
pr: https://github.com/manishjain-py/learnlikemagic/pull/911
started: 2026-12-17
updated: 2026-12-17T15:46:17Z
next: Pull request 911 merges after its final tests, then the team skills move to the admin repo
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
- The second pull request (908) is live since 2026-12-17 10:43 UTC: the student site is released alone, the database knows its three rooms.
- The clean-up (910) is live since 2026-12-17 12:56 UTC: only unused code went, no data.
- The admin website is released from its own repo since 2026-12-17 11:00 UTC. The small admin server runs since 11:38 UTC. All three team tools run on it: UX feedback since 13:51 UTC, usage since 14:50 UTC, teacher feedback since 15:40 UTC.
- The tables stand in their three rooms since 2026-12-17 13:08 UTC.
- Two more packages are built and reviewed: the team skills move to the admin repo, and each repo looks after its own tables.
- Session admin-split-controller-8 (0igde9) took over from admin-split-controller-7 (3x9pmq) on 2026-12-17, by its hand-off. A Claude session controls; Codex workers do the heavy building.

## Done

1. Research, the brief and the interview.
2. The design, the safety rules and the package plan.

## Next steps

1. Pull request 911 merges after its final tests, with a backup right before: each repo looks after its own tables.
2. The team skills move to the admin repo.
3. The interview about the admin pages, then the old code leaves the core.

## Blockers and questions for Manish

- One question: may the lab's pull request 87 merge (a small change to how a chapter run starts)? It blocks only that pull request.
- Later, when he has time: one interview about which admin pages to keep.

## Links

- Product repo: manishjain-py/learnlikemagic, folder `docs/feature-development/admin-split/` on `main` (living state: `STATE.md`)
