---
title: Set up agent-hq
goal: Every agent on every account and machine logs here, and any agent can take over work from the repo alone
state: active
owner: duet-sl-cloud
owner_session: psltp2
repos: manishjain-py/agent-hq@main
last_commit: see git log on main (this initiative's code lives in this repo)
pr: none
started: 2026-12-11
updated: 2026-12-11T15:17:13Z
next: Manish creates the empty GitHub repo; then the owner pushes the first commits
---

# Set up agent-hq

## Goal

Manish works across four Claude accounts, ChatGPT and Gemini accounts, several laptops and phones. When one
account hits its usage limit, another agent must be able to read what was going on and carry it on. This repo
is the shared log and the rulebook, and a private dashboard shows what is in progress.

## Where it stands

Everything is written and committed locally by duet-sl-cloud, but not yet on GitHub: agents cannot create
repositories on this account, so Manish creates the empty repo and the owner then pushes. The dashboard is not
online yet: Manish chose his own AWS (S3, CloudFront and a password) over Cloudflare, and an agent on one of
his Macs with AWS access deploys it as its own initiative, agent-hq/dashboard-aws. Nothing for another agent
to do here until Manish acts; report where things stand and stop.

## Done

1. Agreed the design with Manish (2026-12-11): public repo, one owner per initiative, takeover only on his word,
   diary cleared after 14 days, weekly summary every Monday, private dashboard (Cloudflare at first, changed
   to his own AWS the same day).
2. Wrote AGENTS.md, README.md, CLAUDE.md, GEMINI.md, templates, machines/cloud.md.
3. Wrote scripts/weekly.mjs and its Monday GitHub Action; dry-run tested.
4. Wrote dashboard/build.mjs and its setup notes; built and checked locally.
5. Ran a cold-start handoff test on 2026-12-11: a fresh agent took over on paper from this repo alone and
   listed 12 gaps. All fixed: takeover steps spelled out, a last_commit field, machine naming rules, session id
   in file names, matching time formats, scripts/check.mjs and its Action, starter prompts with account and
   machine.
6. Added "Needs input" on 2026-12-11 at Manish's request: question files per initiative, a dashboard page with
   where to answer each one, a count on the main page, and cleanup of answered questions after 14 days.
7. Moved the dashboard's hosting to Manish's AWS on 2026-12-11: deploy workflow with GitHub OIDC, a
   CloudFront Function password template, and setup steps in dashboard/README.md.

## Next steps

1. Manish: create the empty public repo manishjain-py/agent-hq on GitHub (no README), with the Claude
   GitHub app allowed on it. Then the owner pushes.
2. Manish: give the deploy prompt to an agent on a Mac with AWS access (initiative agent-hq/dashboard-aws).
3. Paste the starter prompt into the other accounts' first sessions and watch the first real initiatives arrive.
4. After the first Monday, check that weekly/ got its summary and the Action committed cleanly.

## Blockers and questions for Manish

- The repo waits on Manish creating it on GitHub (open question).
- The dashboard waits on the AWS deploy from his Mac.

## Links

- Rulebook: AGENTS.md
- Dashboard setup: dashboard/README.md
