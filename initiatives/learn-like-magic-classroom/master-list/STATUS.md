---
title: Classroom workflow master list
goal: One shared web page where people mark each of the 615 Google Classroom workflows as needed, needed with changes or not needed, as the source of truth for what Learn Like Magic Classroom includes
state: active
owner: duet-manishjainpy-cloud
owner_session: 6s3y08
repos: manishjain-py/learnlikemagic-classroom@main
last_commit: 39fc0f2
pr: none
started: 2026-12-11
updated: 2026-12-11T17:10:34Z
next: Manish opens the shared page and confirms it says "All changes saved"; then marking can start
---

# Classroom workflow master list

## Goal

Manish asked (2026-12-11) to turn the workflows PDF into an open web page that is the source of truth for which
Google Classroom features, sub-features and workflows Learn Like Magic Classroom includes, includes with changes
or leaves out. People mark one or many rows, add notes, sort, filter and see colours. It lives in the classroom
repo with a note on its purpose.

## Where it stands

Built and live. The page and its small save service are on main of the classroom repo: `kit/master-list/`
(page, Node server with no packages, row builder, snapshot script, tests) and `product/master-list/` (purpose
and how to read it, the 615 rows, the decisions record). Commit 91469ca (Claude Duet) added them; commit
39fc0f2 (Manish's Mac session) put the page online on Classroom's existing AWS server and documented it under
"Where it runs" in `kit/master-list/README.md` (restart on crash, health check, daily backup of the marks).

Not yet checked from here: Claude Duet's cloud network could not open the live page, so nobody in agent-hq has
confirmed it saves marks. Heads-up already given to Manish: the server's own delivery notes say other web ports
stay closed, and the page uses a newly opened one, so a later check that follows those notes may flag it.

## Done

1. 2026-12-11: Designed a clickable prototype and a 1 min 42 s walkthrough video; Manish approved the design.
2. 2026-12-11: Built the page and save service, with 8 server tests and 5 browser tests passing; pushed to
   main (91469ca), as the classroom repo's rules say.
3. 2026-12-11: Wrote the hand-off prompt for a Mac session; that session deployed it on his AWS and pushed
   39fc0f2.

## Next steps

1. Nothing for an agent to do until Manish opens the shared page and confirms the pill under the title says
   "All changes saved" (not "Read-only copy"). The address is in `product/master-list/README.md`.
2. After each round of marking, take a snapshot into the repo with `node kit/master-list/snapshot.mjs --from
   <address>` and push it, as `product/master-list/README.md` describes.

## Blockers and questions for Manish

- None open. Step 1 above is his.

## Links

- Classroom repo: manishjain-py/learnlikemagic-classroom (private), `product/master-list/README.md` and
  `kit/master-list/README.md`
- Came from: learn-like-magic-classroom/workflows-pdf
