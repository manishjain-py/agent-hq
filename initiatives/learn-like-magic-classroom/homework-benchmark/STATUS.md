---
title: Classroom homework benchmark
goal: Deliver the three-step homework guide and walkthrough on the existing Classroom master list
state: active
owner: codex-manishlearnlikemagic-mac36
owner_session: 6gmnni
repos: manishjain-py/learnlikemagic-classroom@main
last_commit: ae7b4e1
pr: none
started: 2026-12-12
updated: 2026-12-12T16:15:15Z
next: Verify the corrected deployment over the existing public site and exercise the phone and desktop review paths.
---

# Classroom homework benchmark

## Goal

Publish the approved homework example on the existing Classroom master list, keep saved decisions intact, and verify the guide and film on a phone.

## Where it stands

The owner verified both the service’s data directory and its sparse checkout. The first restart rolled back when the homework folder was missing. The rollback preserved the complete saved state. A corrected release is being verified.

## Done

- Checked the authenticated host and pre-release backup.
- Confirmed the rollback preserved the row data and events.
- Added release checks for the live storage and checkout arrangement.

## Next steps

Verify the corrected deployment over the existing public site and exercise the phone and desktop review paths.

## Blockers and questions for Manish

None.

## Links

The private repository and branch are named above. Release instructions are in `kit/master-list/README.md`.
