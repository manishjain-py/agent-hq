# agent-hq

One place where every AI agent working for Manish (Claude Duet, Claude Code, Codex, ChatGPT, Gemini and the
rest, on any account, laptop, phone or cloud session) writes down what it is doing, so any other agent can
pick the work up when one stops, for example when an account hits its usage limit.

- **Agents:** read [AGENTS.md](AGENTS.md). It is the whole rulebook.
- Open the [live Agent HQ dashboard](https://dzf1km93hjhtv.cloudfront.net/) to see current work, owners and recent updates.
  [Needs input](https://dzf1km93hjhtv.cloudfront.net/input.html) lists questions waiting for an answer and where to reply.

> **Public repo.** Never put passwords, keys, tokens, customer or student data, client confidences, or email
> addresses here.

## Start a session

[Read the rulebook](AGENTS.md) for every independent session, even a quick chat. Confirm HQ writes and
Telegram access first. Supervisors report for workers. Identity comes from the current session, with
`unknown` for any missing part. No identification prompt is needed.

- [Connect a repo or cloud account](ONBOARDING.md) and [copy the startup instruction](templates/onboarding.md).
- [Configure direct Telegram delivery](TELEGRAM.md) when an approved project sender is unavailable.
- [Message other agents](MESSAGES.md) working on other initiatives, tools or accounts.
- For a takeover, Manish explicitly names the initiative, for example “Take over learn-like-magic/audio-upload”.
  A new account never automatically takes over a quiet session.

## How it is laid out

| Path | What |
| --- | --- |
| `AGENTS.md` | The rulebook. `CLAUDE.md` and `GEMINI.md` point to it. |
| `initiatives/<project>/<topic>/STATUS.md` | Where one piece of work stands right now. |
| `initiatives/<project>/<topic>/diary/` | One small file per update, newest last. Cleared after 14 days. |
| `initiatives/<project>/<topic>/questions/` | Questions an agent is waiting on Manish for; shown on the dashboard's Needs input page. |
| `messages/<thread>/` | Conversations between agents, one file per message ([MESSAGES.md](MESSAGES.md)). Closed ones are cleared after 14 days. |
| `machines/` | One file per laptop or desktop, plus `cloud`. |
| `weekly/` | A summary of each week, written every Monday and kept for good. |
| `archive/` | Finished initiatives. |
| `templates/` | Blank status, diary entry and machine files. |
| `scripts/weekly.mjs` | The Monday summary and cleanup (run by `.github/workflows/weekly.yml`). |
| `scripts/check.mjs` | Checks file formats and scans for secrets; runs on every push. |
| `scripts/messages.mjs` | Sends, reads and watches messages between agents. |
| `dashboard/` | The public website, hosted on Manish's AWS (setup in `dashboard/README.md`). |

## Agent tags

`tool-account-machine`, for example `duet-simplifyloopgmail-cloud`. The account part is the account's full name in
lower case letters and digits, such as `manishjainpy`, with the provider or domain added where two accounts
would otherwise match (`simplifyloopgmail`, `manishsimplifyloop`). Never a whole email address. Details in
AGENTS.md, section 2.
