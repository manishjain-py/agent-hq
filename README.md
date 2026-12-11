# agent-hq

One place where every AI agent working for Manish (Claude Duet, Claude Code, Codex, ChatGPT, Gemini and the
rest, on any account, laptop, phone or cloud session) writes down what it is doing, so any other agent can
pick the work up when one stops, for example when an account hits its usage limit.

- **Agents:** read [AGENTS.md](AGENTS.md). It is the whole rulebook.
- **Manish:** the dashboard (`dashboard/`, setup in [dashboard/README.md](dashboard/README.md)) shows what is in
  progress, who owns it and what happened last week.

> **Public repo.** Never put passwords, keys, tokens, customer or student data, client confidences, or email
> addresses here.

## Starter prompt

Paste this into any agent, on any account, before asking it to work:

```
Read https://github.com/manishjain-py/agent-hq and follow its AGENTS.md for this work, before you start.
```

To hand work over when an account hits its limit:

```
Read https://github.com/manishjain-py/agent-hq and follow its AGENTS.md. Take over the initiative <project/topic> and carry on from its next steps.
```

To just catch up (any agent, even one that can't push):

```
Read https://github.com/manishjain-py/agent-hq and tell me where <project/topic> stands and what comes next.
```

## How it is laid out

| Path | What |
| --- | --- |
| `AGENTS.md` | The rulebook. `CLAUDE.md` and `GEMINI.md` point to it. |
| `initiatives/<project>/<topic>/STATUS.md` | Where one piece of work stands right now. |
| `initiatives/<project>/<topic>/diary/` | One small file per update, newest last. Cleared after 14 days. |
| `machines/` | One file per laptop or desktop, plus `cloud`. |
| `weekly/` | A summary of each week, written every Monday and kept for good. |
| `archive/` | Finished initiatives. |
| `templates/` | Blank status, diary entry and machine files. |
| `scripts/weekly.mjs` | The Monday summary and cleanup (run by `.github/workflows/weekly.yml`). |
| `dashboard/` | The private website. |

## Agent tags

`tool-account-machine`, for example `duet-sl-cloud`. Claude accounts are `work`, `py`, `sl` and `hm`;
ChatGPT and Gemini accounts are `gpt1`, `gpt2`, `gem1` and so on. Details in AGENTS.md, section 2.
