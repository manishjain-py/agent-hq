---
title: Classroom homework benchmark
goal: Deliver one reviewed example linking research, an interactive homework proposal and films to a master-list row
state: blocked
owner: codex-manishjainpy-cloud
owner_session: v8ahoo
repos: manishjain-py/learnlikemagic-classroom@main
last_commit: ae7b4e1
pr: none
started: 2026-12-12
updated: 2026-12-12T16:06:27Z
next: On explicit takeover, use the authorized Mac to release the homework update to the existing live master list and verify it.
---

# Classroom homework benchmark

## Goal

Deploy the three-step explanation and single Learn Like Magic walkthrough to the existing live Classroom master list. Keep this work under homework-benchmark. Do not take over the separate master-list initiative.

## Where it stands

The live rollout is pending. The founder selected the existing site and authorized this update. No separate site should be published. The private repo on main contains both the intended homework release at `0afd284` and its deployment tools at `ae7b4e1`. These commits have different purposes. The latter packages the former.

## Done

- The phone layout, walkthrough and review history passed local checks.
- A disposable release test preserved decisions and exercised rollback and retry.
- A clean checkout of main passed the package check. No previous chat, download or cloud workspace is needed.

## Next steps

1. Follow the Agent HQ takeover process after Manish explicitly assigns this initiative. Use a local session with access to the authorized Mac's terminal, private repository and deployment profile.
2. Fetch the full history of the private repo's main branch and check that it matches the recorded commit. Preserve any local work. Use a fresh checkout if appropriate.
3. In `kit/master-list/README.md` follow **Release the homework update on the existing host**. Use that section's pinned release tool. Check whether the update is already live before deploying. Preserve the existing marks, notes and history.
4. Verify the existing live master list opens the guide, the three steps display on mobile, the film plays and seeks, and saved work is intact. Confirm cleanup of temporary access. Leave live decisions unchanged during checks.
5. Report the verified result to Manish privately. Update this initiative's status and diary. Keep private addresses, links and access details out of this public repo. Do not start another workflow.

## Blockers and questions for Manish

Cloud could not access the deployment account. The Mac session needs an explicit takeover instruction and working local access. If the release is blocked, report the exact failed step privately and keep the status pending.

## Links

Private repo and branch are in the header. The release guide is in `kit/master-list/README.md`.
