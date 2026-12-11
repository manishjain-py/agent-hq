---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard over HTTPS with a password and automatic deployment from main
state: blocked
owner: codex-pending-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: 1206e37
pr: none
started: 2026-12-11
updated: 2026-12-11T15:39:50Z
next: Wait for Manish’s approval, account label and private credential digest
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job, an HTTPS password prompt, a dashboard page after sign-in, and a 401 for a wrong password. Leave an undo note.

## Where it stands

Codex on mac48 owns the work. The account label is provisional because the starter prompt left it blank. The machine is registered. AWS inspection is read-only until Manish approves the plan.

## Done

- Read the Agent HQ rulebook, dashboard guide and deploy workflow.
- Confirmed the target initiative was available.
- Verified the AWS region and existing GitHub OIDC provider, checked proposed names, and identified the immutable main-branch trust and public-log handling needed. See the [deployment plan](notes/aws-plan.md).

## Next steps

1. Wait for Manish’s response in the originating chat.
2. Record each answer without publishing any sensitive value. Recheck ownership and names before provisioning.

## Blockers and questions for Manish

The [three open questions](questions/) cover approval, the Codex account label and the private credential digest. Nothing for an agent to provision until Manish gives approval.

## Links

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
