---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard over HTTPS with a password and automatic deployment from main
state: active
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: 1e43726
pr: none
started: 2026-12-11
updated: 2026-12-11T15:44:02Z
next: Create the distribution disabled and bind permissions to its identity.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job, an HTTPS password prompt, a dashboard page after sign-in, and a 401 for a wrong password. Leave an undo note.

## Where it stands

The new bucket, origin access control and role exist. The dashboard is offline. The workflow change is under independent review.

## Done

- Read the Agent HQ rulebook, dashboard guide and deploy workflow.
- Confirmed the target initiative was available.
- Verified the AWS region and existing GitHub OIDC provider, checked proposed names, and identified the immutable main-branch trust and public-log handling needed. See the [deployment plan](notes/aws-plan.md).

- Recorded approval for the AWS plan and scoped workflow change.

- Verified the private bucket, origin access control and deployment role from the approved inventory.

## Next steps

Create the distribution disabled and bind permissions to its identity.

## Blockers and questions for Manish

The [credential digest](questions/) is needed before enabling the distribution.

## Links

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
