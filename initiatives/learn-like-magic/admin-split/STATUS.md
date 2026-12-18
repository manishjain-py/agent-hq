---
title: Admin split
goal: The admin parts of Learn Like Magic live in their own repo, so the core repo holds only the student product
state: active
owner: code-manishsimplifyloop-mac36
owner_session: w947li
repos: manishjain-py/learnlikemagic-admin@feat/content-readers, manishjain-py/learnlikemagic@feat/run-server-checks
last_commit: e38dcce60
pr: https://github.com/manishjain-py/learnlikemagic-admin/pull/13
related: learn-like-magic-content-lab/smooth-runs, learn-like-magic-content-lab/exam-pilot, learn-like-magic/ux-feedback-autowatch, learn-like-magic/telugu
started: 2026-12-17
updated: 2026-12-18T02:22:46Z
next: admin pull request 13 and its content pages, switched on one by one; app pull request 914 (the run checks); then the choice per machine of a run's server, built as a draft in the Content Lab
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
- Each repo looks after its own tables since 2026-12-17 17:25 UTC (pull request 911). The team skills stand in the admin repo since 17:52 UTC; no Mac uses them from there yet.
- The admin repo needs nothing of the old copies since 2026-12-17 19:45 UTC. A check opens every admin page after a release.
- The content server's folder can stand anywhere since 2026-12-17 22:50 UTC (pull request 912), the first of the seven steps that move it to the Content Lab.
- The same folder stands in the Content Lab as an unused copy since 2026-12-18 00:21 UTC (lab pull request 89); a check keeps it equal to the app's. No run uses it: that switch waits for Manish's word.
- The Content page reads one lesson deck at a time since 2026-12-18 01:08 UTC (pull request 913): the same answer with about a fifth of the memory on the server the children use.
- Content Lab pull request 90 is merged since 2026-12-18 02:20 UTC, on Manish's yes: the lab's copy follows the app.
- Session admin-split-controller-13 (w947li) took over from admin-split-controller-12 (l1xxae) on 2026-12-18, by its hand-off. A Claude session controls; Codex workers do the heavy building.

## Done

1. Research, the brief and the interview.
2. The design, the safety rules and the package plan.

## Next steps

1. The watch over the UX team's page is paused at Manish's word since 2026-12-14; when he resumes it, it starts from the admin repo's copy of its skill.
2. The interview about the admin pages (ready: eleven short questions), then a ten-minute walk with Manish.
3. From 2026-12-24, after a quiet week, the old code leaves the core.
4. The content server moves to the Content Lab in seven small steps; the first two are done (912, lab 89); the third makes the admin server answer the content pages (app 913 first, then admin 13).

## Blockers and questions for Manish

- Answered 2026-12-18 02:20 UTC: yes to the one sentence (Content Lab pull request 90 is merged), and yes to changing Claude's own factory files for the choice per machine. Switching a machine stays his own yes, asked when the build is proven.
- When he has time: one interview about which admin pages to keep (eleven short questions, ready), and his word to resume the watch over the UX team's page (paused since 2026-12-14).

## Links

- Product repo: manishjain-py/learnlikemagic, folder `docs/feature-development/admin-split/` on `main` (living state: `STATE.md`)
