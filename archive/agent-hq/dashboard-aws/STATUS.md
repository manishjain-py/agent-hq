---
title: Host the Agent HQ dashboard on AWS
goal: Serve the dashboard publicly over HTTPS from private S3 with automatic deployment from main
state: done
owner: codex-manishjainpy-mac48
owner_session: qil0x8
repos: manishjain-py/agent-hq@main
last_commit: 0e59333
pr: https://github.com/manishjain-py/agent-hq/pull/1
started: 2026-12-11
updated: 2026-12-11T15:56:20Z
next: Complete. Future pushes to main rebuild the dashboard.
---

# Host the Agent HQ dashboard on AWS

## Goal

A successful Deploy dashboard job and a working public HTTPS dashboard with no sign-in. Keep the S3 origin private and leave an undo note.

## Where it stands

The [dashboard](https://dzf1km93hjhtv.cloudfront.net/) is live. Visitors can open it without signing in. CloudFront reads from
the private S3 bucket in `us-east-1`. Pushes to `main` automatically deploy updates.

## Done

- Verified that both the [first deploy](https://github.com/manishjain-py/agent-hq/actions/runs/48818072831) and the [closeout push](https://github.com/manishjain-py/agent-hq/actions/runs/48818280216) uploaded the dashboard and refreshed CloudFront.
- Verified an HTTP-to-HTTPS redirect, anonymous `200` responses for the home page, Needs input, Agents and dashboard data, and a `403` for direct S3 access.
- Recorded the live configuration and [undo procedure](notes/undo.md). The [workflow change](https://github.com/manishjain-py/agent-hq/pull/1) passed CI and Codex review. CodeRabbit returned no review.

## Next steps

Hosting is complete. Future pushes to `main` rebuild the dashboard.

## Blockers and questions for Manish

None.

## Links

- [Hosting guide and live resources](../../../dashboard/README.md#live-deployment)
- [Deploy workflow](../../../.github/workflows/deploy.yml)
- [Original proposal and cost assumptions](notes/aws-plan.md)
