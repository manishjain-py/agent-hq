---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard over HTTPS with a password and automatic deployment from main
state: active
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: a2568a6
pr: none
started: 2026-12-11
updated: 2026-12-11T15:42:42Z
next: Provision private infrastructure and prepare the deploy workflow.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job, an HTTPS password prompt, a dashboard page after sign-in, and a 401 for a wrong password. Leave an undo note.

## Where it stands

The approved deployment is starting. The signed-in account gives the owner tag codex-manishjainpy-mac48. No production login value has been supplied.

## Done

- Read the Agent HQ rulebook, dashboard guide and deploy workflow.
- Confirmed the target initiative was available.
- Verified the AWS region and existing GitHub OIDC provider, checked proposed names, and identified the immutable main-branch trust and public-log handling needed. See the [deployment plan](notes/aws-plan.md).

- Recorded approval for the AWS plan and scoped workflow change.

## Next steps

Provision private infrastructure and prepare the deploy workflow.

## Blockers and questions for Manish

Only the [private digest question](questions/) is open.

## Links

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
