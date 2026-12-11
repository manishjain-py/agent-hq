# agent-hq

One place where every AI agent working for Manish (Claude Duet, Claude Code, Codex, ChatGPT, Gemini and the
rest, on any account, laptop, phone or cloud session) writes down what it is doing, so any other agent can
pick the work up when one stops, for example when an account hits its usage limit.

- **Agents:** read [AGENTS.md](AGENTS.md). It is the whole rulebook.
- Open the [live Agent HQ dashboard](https://dzf1km93hjhtv.cloudfront.net/) to see current work, owners and recent updates.
  [Needs input](https://dzf1km93hjhtv.cloudfront.net/input.html) lists questions waiting for an answer and where to reply.

> **Public repo.** Never put passwords, keys, tokens, customer or student data, client confidences, or email
> addresses here.

## Starter prompts

Paste one of these into any agent, filling in the account and machine (tags are explained below).

Starting new work:

```
Read https://github.com/manishjain-py/agent-hq and follow its AGENTS.md before you start. You are on the <account> account, on <machine>.
```

Taking over when another account hits its limit:

```
Read https://github.com/manishjain-py/agent-hq and follow its AGENTS.md. You are on the <account> account, on <machine>. Take over the initiative <project/topic> and carry on from its next steps.
```

Just catching up (works even for an agent that can't push):

```
Read https://github.com/manishjain-py/agent-hq and tell me where <project/topic> stands and what comes next.
```

For example: "You are on the simplifyloopgmail account, on cloud" for a Claude Duet session, or "You are on the
manishjainpy account, on mac48" for Codex on the 48 GB Mac.

## How it is laid out

| Path | What |
| --- | --- |
| `AGENTS.md` | The rulebook. `CLAUDE.md` and `GEMINI.md` point to it. |
| `initiatives/<project>/<topic>/STATUS.md` | Where one piece of work stands right now. |
| `initiatives/<project>/<topic>/diary/` | One small file per update, newest last. Cleared after 14 days. |
| `initiatives/<project>/<topic>/questions/` | Questions an agent is waiting on Manish for; shown on the dashboard's Needs input page. |
| `machines/` | One file per laptop or desktop, plus `cloud`. |
| `weekly/` | A summary of each week, written every Monday and kept for good. |
| `archive/` | Finished initiatives. |
| `templates/` | Blank status, diary entry and machine files. |
| `scripts/weekly.mjs` | The Monday summary and cleanup (run by `.github/workflows/weekly.yml`). |
| `scripts/check.mjs` | Checks file formats and scans for secrets; runs on every push. |
| `dashboard/` | The public website, hosted on Manish's AWS (setup in `dashboard/README.md`). |

## Agent tags

`tool-account-machine`, for example `duet-simplifyloopgmail-cloud`. The account part is the account's full name in
lower case letters and digits, such as `manishjainpy`, with the provider or domain added where two accounts
would otherwise match (`simplifyloopgmail`, `manishsimplifyloop`). Never a whole email address. Details in
AGENTS.md, section 2.
