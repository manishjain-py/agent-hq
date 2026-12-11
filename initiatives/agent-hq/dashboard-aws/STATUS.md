---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard over HTTPS with a password and automatic deployment from main
state: active
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: e6f6b4f
pr: none
started: 2026-12-11
updated: 2026-12-11T15:44:35Z
next: Prepare and test the unpublished password function, then enable publishing after workflow review.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job, an HTTPS password prompt, a dashboard page after sign-in, and a 401 for a wrong password. Leave an undo note.

## Where it stands

Four AWS resources and their policies exist. The distribution is disabled while the password digest is pending.

## Done

- Read the Agent HQ rulebook, dashboard guide and deploy workflow.
- Confirmed the target initiative was available.
- Verified the AWS region and existing GitHub OIDC provider, checked proposed names, and identified the immutable main-branch trust and public-log handling needed. See the [deployment plan](notes/aws-plan.md).

- Recorded approval for the AWS plan and scoped workflow change.

- Verified the private bucket, origin access control and deployment role from the approved inventory.

- Verified the new distribution is disabled and the S3 bucket policy is private.

## Next steps

Prepare and test the unpublished password function, then enable publishing after workflow review.

## Blockers and questions for Manish

The [credential digest](questions/) is needed before public serving can be enabled.

## Links

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
