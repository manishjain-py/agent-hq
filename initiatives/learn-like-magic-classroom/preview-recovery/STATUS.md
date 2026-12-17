---
title: Recover a failed dashboard preview
goal: Fix the review process so a saved preview request can finish reliably
state: active
owner: codex-unknown-mac36
owner_session: 77de18
repos: manishjain-py/learnlikemagic-classroom@main
last_commit: 98e11e1
pr: none
started: 2026-12-17
updated: 2026-12-17T14:44:51Z
next: Finish the private render check then retry the original saved request once and verify the dashboard.
---
## Goal
Recover saved preview work and prevent repeat failures.

## Where it stands
An isolated browser retry recovered the same job and reached the approval step. Testing the next stage uncovered a second failure when the renderer rejected a draft and a retry reused it. The controller now rejects invalid fields early and redraws failed previews while keeping verified uploads.
The updated service is running and the automated checks passed. No shared decisions changed.

## Done
Deploy corrected planning and preview retry handling.

## Next steps
Finish the private render check then retry the original saved request once and verify the dashboard.

## Blockers and questions for Manish
None.

## Links
See the private project for the detailed record.
