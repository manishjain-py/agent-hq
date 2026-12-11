---
title: Set up agent-hq
goal: Every agent on every account and machine logs here, and any agent can take over work from the repo alone
state: active
owner: duet-sl-cloud
owner_session: psltp2
repos: manishjain-py/agent-hq@main
pr: none
started: 2026-12-11
updated: 2026-12-11T15:04:36Z
next: Manish puts the dashboard online on Cloudflare (dashboard/README.md)
---

# Set up agent-hq

## Goal

Manish works across four Claude accounts, ChatGPT and Gemini accounts, several laptops and phones. When one
account hits its usage limit, another agent must be able to read what was going on and carry it on. This repo
is the shared log and the rulebook, and a private dashboard shows what is in progress.

## Where it stands

The repo, the rulebook, the templates, the weekly cleanup and the dashboard code are written and pushed. The
dashboard is not online yet: it needs Manish's own free Cloudflare account. A cold-start handoff test (a fresh
agent reading only this repo) was run; see the diary.

## Done

1. Agreed the design with Manish (2026-12-11): public repo, one owner per initiative, takeover only on his word,
   diary cleared after 14 days, weekly summary every Monday, private dashboard on Cloudflare.
2. Wrote AGENTS.md, README.md, CLAUDE.md, GEMINI.md, templates, machines/cloud.md.
3. Wrote scripts/weekly.mjs and its Monday GitHub Action; dry-run tested.
4. Wrote dashboard/build.mjs and its setup notes; built and checked locally.

## Next steps

1. Manish: create the Cloudflare account and follow dashboard/README.md.
2. Paste the starter prompt into the other accounts' first sessions and watch the first real initiatives arrive.
3. After the first Monday, check that weekly/ got its summary and the Action committed cleanly.

## Blockers and questions for Manish

- The dashboard waits on his Cloudflare account.

## Links

- Rulebook: AGENTS.md
- Dashboard setup: dashboard/README.md
