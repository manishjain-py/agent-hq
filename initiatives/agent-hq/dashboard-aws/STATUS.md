---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard publicly over HTTPS from private S3 with automatic deployment from main
state: done
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: d1463ab
pr: https://github.com/manishjain-py/agent-hq/pull/1
started: 2026-12-11
updated: 2026-12-11T15:54:45Z
next: Complete. Future pushes to main rebuild the dashboard.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job and a working public HTTPS dashboard with no sign-in. Keep the S3 origin private and leave an undo note.

## Where it stands

The [public HTTPS dashboard](https://dzf1km93hjhtv.cloudfront.net/) is live. Its private S3 bucket is in us-east-1. CloudFront signs origin requests and serves visitors without a password. The main-branch deploy uses the existing OIDC provider and the dedicated role. A documentation follow-up concerns the setup owner’s status.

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

- Verified the [successful deployment](https://github.com/manishjain-py/agent-hq/actions/runs/48818072831), anonymous HTTPS 200 responses, HTTP redirect and direct-origin 403. The [workflow change](https://github.com/manishjain-py/agent-hq/pull/1) passed CI and Codex review. The optional CodeRabbit review produced no result.

## Next steps

Complete. Future pushes to main rebuild the dashboard.

## Blockers and questions for Manish

Hosting is complete. The [setup status correction](questions/2026-12-11T155445Z--codex-manishjainpy-mac48--qil0x8.md) is open.

## Links

- [Public dashboard](https://dzf1km93hjhtv.cloudfront.net/)
- [First verified deployment](https://github.com/manishjain-py/agent-hq/actions/runs/48818072831)
- [Workflow and documentation PR](https://github.com/manishjain-py/agent-hq/pull/1)
- [Undo this deployment](notes/undo.md)

- [Dashboard setup](../../../dashboard/README.md)
- [Deploy dashboard](../../../.github/workflows/deploy.yml)
