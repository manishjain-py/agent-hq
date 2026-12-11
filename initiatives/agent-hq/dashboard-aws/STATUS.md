---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard publicly over HTTPS from private S3 with automatic deployment from main
state: active
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: 5b2ee34
pr: none
started: 2026-12-11
updated: 2026-12-11T15:46:41Z
next: Finish the reviewed workflow change, run Deploy dashboard and check public HTTP responses.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job and a working public HTTPS dashboard with no sign-in. Keep the S3 origin private and leave an undo note.

## Where it stands

CloudFront is enabled. The S3 origin is private. The deploy activation variable is withheld until the reviewed masked workflow is on main.

## Done

- Read the Agent HQ rulebook, dashboard guide and deploy workflow.
- Confirmed the target initiative was available.
- Verified the AWS region and existing GitHub OIDC provider, checked proposed names, and identified the immutable main-branch trust and public-log handling needed. See the [deployment plan](notes/aws-plan.md).

- Recorded approval for the AWS plan and scoped workflow change.

- Verified the private bucket, origin access control and deployment role from the approved inventory.

- Verified the new distribution is disabled and the S3 bucket policy is private.

- Closed the hash question after Manish made the dashboard public.

- Removed the unassociated draft password function.

- Enabled HTTPS serving and wrote the [undo note](notes/undo.md).

## Next steps

Finish the reviewed workflow change, run Deploy dashboard and check public HTTP responses.

## Blockers and questions for Manish

None.

## Links

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
