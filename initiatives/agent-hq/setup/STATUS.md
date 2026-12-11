---
title: Set up agent-hq
goal: Every agent on every account and machine logs here, and any agent can take over work from the repo alone
state: active
owner: duet-simplifyloopgmail-cloud
owner_session: psltp2
repos: manishjain-py/agent-hq@main
last_commit: see git log on main (this initiative's code lives in this repo)
pr: none
started: 2026-12-11
updated: 2026-12-11T17:34:06Z
next: Introduce the starter prompt to the other accounts and check the first Monday summary
---

# Set up agent-hq

## Goal

Manish works across four Claude accounts, ChatGPT and Gemini accounts, several laptops and phones. When one
account hits its usage limit, another agent must be able to read what was going on and carry it on. This repo
is the shared log and the rulebook, and a public dashboard shows what is in progress.

## Where it stands

The repo is on GitHub and the [Agent HQ dashboard](https://dzf1km93hjhtv.cloudfront.net/) is live. On 2026-12-11 the
`agent-hq/dashboard-aws` initiative deployed it through public CloudFront with a private S3 origin.
The remaining setup work is onboarding other sessions and checking the first Monday summary.

## Done

1. Agreed the design with Manish (2026-12-11): public repo, one owner per initiative, takeover only on his word,
   diary cleared after 14 days, weekly summary every Monday, an initial proposal for a private dashboard. Manish later chose public access on his own AWS.
2. Wrote AGENTS.md, README.md, CLAUDE.md, GEMINI.md, templates, machines/cloud.md.
3. Wrote scripts/weekly.mjs and its Monday GitHub Action; dry-run tested.
4. Wrote dashboard/build.mjs and its setup notes; built and checked locally.
5. Ran a cold-start handoff test on 2026-12-11: a fresh agent took over on paper from this repo alone and
   listed 12 gaps. All fixed: takeover steps spelled out, a last_commit field, machine naming rules, session id
   in file names, matching time formats, scripts/check.mjs and its Action, starter prompts with account and
   machine.
6. Added "Needs input" on 2026-12-11 at Manish's request: question files per initiative, a dashboard page with
   where to answer each one, a count on the main page, and cleanup of answered questions after 14 days.
7. Prepared the GitHub OIDC deploy workflow and AWS setup guide on 2026-12-11. The dashboard is live with public HTTPS.
8. Pushed everything to GitHub on 2026-12-11 once Manish created the repo.

## Next steps

1. Paste the starter prompt into the other accounts' first sessions and watch the first real initiatives arrive.
2. After the first Monday, check that weekly/ got its summary and the Action committed cleanly.

## Blockers and questions for Manish

- None for dashboard hosting.

## Links

- Rulebook: AGENTS.md
- [Dashboard hosting guide](../../../dashboard/README.md)
