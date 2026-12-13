# Enable reporting on another machine, account or project

## One shared policy

Use the [startup instruction](templates/onboarding.md) to point each repo to [the rulebook](AGENTS.md).
Keep the policy here. Agent HQ remains public. The origin project remains the detailed record of work.
Only publish concise operational summaries approved for public view, even in questions and branch references.
Always leave credentials, private links, personal details, client confidences and raw chats out.

1. Start from the latest default branch. Find the guide for each independent session, including controllers
   and scheduled agents. Add the instruction before other work. Keep a single source and short pointers
   for other clients. Avoid circular imports and check combined instruction size.
2. For a chat or app that does not load those files, add the same instruction to its project context.
   An arbitrary chat with no repo or configured project cannot discover this policy by itself.
3. Connect the working repo and grant the responsible session scoped write access to **agent-hq main**.
   Use the existing approved Git or connected app. Public read access alone will fail startup.
4. Configure independent Telegram access in the execution environment. Use a trusted project sender or
   [the fallback](TELEGRAM.md). Check connectivity during the actual task, not just installation.
   Keep credentials outside Git. Never send a bot token through a prompt, repo instruction or public log.
   A shell-less client needs authorised write and send actions. A client lacking either must wait.
5. On a phone, configure the account doing the work. A cloud job uses the cloud environment.
   Test each subscription separately. A verified Mac does not prove another laptop or account works.

## Quick chat from the command line

From an isolated, current checkout of HQ, choose a project and tag. Generate a session ID once.
The helper creates local files only. Use the same ID for the stop, and inspect the diff before each push.

```sh
session=$(node -e "console.log(require('node:crypto').randomBytes(3).toString('hex'))")
printf '%s\n' 'Discussing how to find homework' |
  node scripts/conversation.mjs learn-like-magic-classroom codex-unknown-cloud "$session" start
node scripts/check.mjs
```

Stage only your own entry and the shared STATUS if newly created. Commit, push and verify it on main
before answering. For the closeout, use the same command with `stop` and the public outcome. Send one
brief routine update through the project's sender. Use the question files in §5 for unanswered questions.
For sustained work use a normal initiative from the start. See [§3](AGENTS.md#3-initiatives).

## Rollout map

Use the repo name from its origin URL. Do not use a checkout folder name, which can contain a task suffix.
Use the existing project if it already has history. The following are the default names for new records.

| Repo | Project | Special handling |
| --- | --- | --- |
| agent-hq | agent-hq | No recursive reporting or Telegram forwarding |
| learnlikemagic | learn-like-magic | Shared guide and README. For Gemini CLI include AGENTS.md in context.fileName as the app README describes |
| learnlikemagic-business | learn-like-magic-business | Keep financial and private source details in the business repo |
| learnlikemagic-classroom | learn-like-magic-classroom | Controller uses the Classroom sender |
| learnlikemagic-content-lab | learn-like-magic-content-lab | Supervisors watch detached jobs and use lab routes |
| learnlikemagic-schools | learn-like-magic-schools | Keep the dedicated Schools route and review separation |
| learnlikemagic-marketing | learn-like-magic-marketing | Shared Claude guide. Preserve film approvals |
| learnlikemagic-qa | learn-like-magic-qa | Check both agent contracts. Retain QA report receipts |
| learnlikemagic-code-reviews | learn-like-magic-code-reviews | Controller only. Review backends keep their output contract |
| learnlikemagic-code-quality-audit | learn-like-magic-code-quality-audit | Audit lead only. Snapshot stays read-only |
| llm-competitive-wiki | llm-competitive-wiki | Keep the separate briefing delivery |

## Acceptance and undo

- Start a fresh session without mentioning HQ. Verify a start on main, session ID, closeout, live dashboard and
  Telegram receipt. Run a delegated job and check that the supervisor alone reports. Never send test alerts to a team.
- In a sandbox, remove each permission in turn. Check that work waits until access returns.
  Recheck after a subscription switch. Test authorised takeover and a same-tag session without takeover rights.
- Record working, blocked and untested environments separately. An interrupted session may have no stop.
- Undo by reverting the appropriate onboarding commit and removing any corresponding project instruction.
  Preserve the history. If reverting HQ itself, remove dependent pointers first.

## What worked in the 13 December 2026 pilot

These observations apply to the tested sessions. Repeat the checks on each new account.

- **Local Codex on mac36.** A fresh Classroom chat read the instructions, checked the reporting paths,
  pushed a [start](https://github.com/manishjain-py/agent-hq/commit/c17bc9d), sent one routine message
  through the Classroom sender, then pushed a [stop and related note](https://github.com/manishjain-py/agent-hq/commit/7f167e9).
  The [Agents page](https://dzf1km93hjhtv.cloudfront.net/agents.html) showed the distinct session.
- **Claude Code cloud.** Choosing only the working repo produced a read-only copy of public HQ.
  Adding HQ after launch still gave read-only access in that test. On **New**, select the working repo.
  Open the repository picker again, find `manishjain-py/agent-hq` and use Shift+Enter to add it alongside.
  Check that both names appear before starting. A new session then [wrote a blocker note to main](https://github.com/manishjain-py/agent-hq/commit/43c2e60).
  A dedicated personal environment can save that selection. Check scheduled tasks separately.
  The default environment in this test lacked both the Telegram credential and access to `api.telegram.org`.
  See [Claude's environment settings](https://code.claude.com/docs/en/cloud-environments).
- **Codex cloud.** Use a private environment with Classroom and HQ on their default branches. In the
  tested account, select **Location → Cloud → Classroom + Agent HQ**. The saved start skill reads both
  guides and checks access. Setup passed all 16 offline HQ tests and [verified a push](https://github.com/manishjain-py/agent-hq/commit/a5f8688).
  A fresh session from the published version [recorded the missing Telegram credential and stopped](https://github.com/manishjain-py/agent-hq/commit/42c3a0f).
  The setup probe also found the Telegram host blocked. The saved pilot has no bot token.
- **Other clients.** The repo instructions do not confer access. If the tool only reads public files,
  attach a write-capable connection. Check Telegram separately with an approved sender. Test both from
  inside the running job. A setup script alone cannot prove runtime permissions. See
  [Codex cloud environment settings](https://learn.chatgpt.com/docs/environments/cloud-environment) and
  [ChatGPT app permissions](https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt).

If a raw GitHub link serves a stale guide just after a policy change, use the file at the latest verified
main commit. For example, in a trusted HQ checkout use `git fetch origin main` then `git show FETCH_HEAD:AGENTS.md`.
