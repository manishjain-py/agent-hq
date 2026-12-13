# Connect another repo

Put this near the top of the shared guide. Preserve local instructions and worker boundaries.

> For every independent session for Manish, even a quick question, first follow
> [Agent HQ](https://raw.githubusercontent.com/manishjain-py/agent-hq/main/AGENTS.md).
> Verify writes to HQ and direct Telegram delivery separately. If blocked, pause the task and follow HQ recovery (§7–8).
> Log every session. Supervisors report for workers.

For Gemini CLI, import the shared guide in the root `GEMINI.md` using `@./AGENTS.md` on its own line
(or `@./CLAUDE.md` when Claude holds the shared guide). A plain Markdown link need not load the file.
Check what the client actually loads from both the root and a nested folder.

Add the project’s short name, approved sender and any special private route beside it.
Give the same instruction to a project or cloud environment that skips repo files.
See [onboarding](../ONBOARDING.md) before enabling it.
