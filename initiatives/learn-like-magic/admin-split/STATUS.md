---
title: Admin split
goal: The admin parts of Learn Like Magic live in their own repo, so the core repo holds only the student product
state: active
owner: code-manishsimplifyloop-mac36
owner_session: 9t4p41
repos: manishjain-py/learnlikemagic@main
last_commit: 7ce4aa1a3
pr: none
started: 2026-12-17
updated: 2026-12-17T04:47:22Z
next: Waiting for Manish: Admin split, question 7: may unused factory routes and tables of removed features be deleted before the move?
---

# Admin split

## Goal

Manish, 2026-12-17: separate the admin pages (and whatever backend and database pieces only they need) from the core
Learn Like Magic repo, the way the content factories moved to Content Lab. The core repo stays lean, with high quality
standards. The admin repo may have its own, different standards. The admin pages keep working as they do now. Outdated
admin pages may be deleted. First thorough research, then a detailed interview with him, then a plan.

## Where it stands

Session admin-split-controller-1 is doing read-only research. No product code has changed.

## Done

1. 2026-12-17: the shared checkout was brought up to date with main.

## Next steps

1. Map the admin pages, the admin backend, the database tables and the pipeline.
2. Interview Manish, one question at a time, and record each decision.

## Blockers and questions for Manish

- None yet.

## Links

- Product repo: manishjain-py/learnlikemagic
