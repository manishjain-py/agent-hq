---
title: Google Classroom workflows PDF, free or paid
goal: A simple PDF of every Google Classroom workflow, by feature and sub-feature, saying whether it is free, needs a school account or needs a paid plan
state: done
owner: duet-manishjainpy-cloud
owner_session: 6s3y08
repos: manishjain-py/learnlikemagic-classroom@main
last_commit: 91469ca
pr: none
started: 2026-12-11
updated: 2026-12-11T17:10:34Z
next: Nothing for an agent to do; the list now lives on in learn-like-magic-classroom/master-list
---

# Google Classroom workflows PDF, free or paid

## Goal

Manish asked (2026-12-11) for a simple PDF listing every Google Classroom workflow by feature, sub-feature and
account type, so he could see which ones are free, which need a school account and which need a paid plan.

## Where it stands

Done. The 27-page PDF covers all 615 workflows in 21 areas and 89 sub-features: 218 free, 213 school account,
184 paid plan. It was built from the classroom repo's Google Classroom reference (read only), then checked by
independent checker agents and corrected. A copy is in the classroom repo at
`product/master-list/sources/google-classroom-free-or-paid.pdf`, with the checked rows beside it in
`free-or-paid.json` (commit 91469ca). The original, its build script and the checkers' results are in the
Claude Duet project folder (`classroom-report/`), which only Claude Duet on the manishjainpy account can reach.

## Done

1. 2026-12-11: Found the classroom project (repo manishjain-py/learnlikemagic-classroom) and summarised where it
   stands for Manish. Read only; nothing changed.
2. 2026-12-11: Built the PDF from the reference pages, with a plain meaning for each workflow.
3. 2026-12-11: Five checker agents checked the first pages and all 615 rows (132 rows against Google's own
   pages). Fixed 5 account-type calls and about 30 meanings; 39 rows are marked "?" where Google's pages are
   unclear or conflict.
4. 2026-12-11: The PDF and its rows became the source of the shared master list (see
   learn-like-magic-classroom/master-list).

## Next steps

1. Nothing for an agent to do. Corrections to the research go into the master list's sources, following the
   classroom repo's rules.

## Blockers and questions for Manish

- None.

## Links

- Classroom repo: manishjain-py/learnlikemagic-classroom (private), `product/master-list/sources/`
- Follow-on initiative: learn-like-magic-classroom/master-list
