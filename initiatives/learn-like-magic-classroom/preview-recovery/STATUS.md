---
title: Recover a failed dashboard preview
goal: Fix the review process so a saved preview request can finish reliably
state: active
owner: codex-unknown-mac36
owner_session: 77de18
repos: manishjain-py/learnlikemagic-classroom@main
last_commit: 52ef329
pr: none
started: 2026-12-17
updated: 2026-12-17T14:39:31Z
next: Complete the rehearsal, deploy the controller fix and check the existing request on the shared service.
---
## Goal
Recover saved preview work and prevent repeat failures.

## Where it stands
The saved job and its two retries reached the controller. A private replay reproduced the rejected plan type and identified missing numbered reference steps. The old logs identify the stage but do not retain individual replies.
The fix separates form planning from conversation and preserves the chosen base. Controller tests passed. A browser rehearsal is running on a disposable copy.

## Done
Reproduce and fix a planning error on preview requests.

## Next steps
Complete the rehearsal, deploy the controller fix and check the existing request on the shared service.

## Blockers and questions for Manish
None.

## Links
See the private project for the detailed record.
