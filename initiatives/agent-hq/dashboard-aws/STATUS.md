---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard publicly over HTTPS from private S3 with automatic deployment from main
state: active
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: d80dd3e
pr: none
started: 2026-12-11
updated: 2026-12-11T15:45:40Z
next: Retire the draft function and configure GitHub deployment, then verify public HTTPS from CloudFront.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job and a working public HTTPS dashboard with no sign-in. Keep the S3 origin private and leave an undo note.

## Where it stands

The private S3 bucket, OAC, scoped IAM role and disabled distribution exist. An unassociated draft function can be removed. The deploy workflow and public-site docs are in PR 1.

## Done

- Read the Agent HQ rulebook, dashboard guide and deploy workflow.
- Confirmed the target initiative was available.
- Verified the AWS region and existing GitHub OIDC provider, checked proposed names, and identified the immutable main-branch trust and public-log handling needed. See the [deployment plan](notes/aws-plan.md).

- Recorded approval for the AWS plan and scoped workflow change.

- Verified the private bucket, origin access control and deployment role from the approved inventory.

- Verified the new distribution is disabled and the S3 bucket policy is private.

- Closed the hash question after Manish made the dashboard public.

## Next steps

Retire the draft function and configure GitHub deployment, then verify public HTTPS from CloudFront.

## Blockers and questions for Manish

None.

## Links

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
