---
question: Interview question 2: should this build also make Codex lessons pass the factory quality checks, measured first on GPT-6.3 Astra?
status: answered
asked: 2026-12-18T02:14:59Z
agent: code-simplifyloopgmail-mac64
session: 090f5b
where: Claude Code on mac64, session content-lab-task, simplifyloopgmail account
link: none
answered: 2026-12-18T02:23:26Z
answer: Keep it parked: this build fixes only how runs flow; Codex lesson quality waits for a later build
---
Options: 1 include it, measure first (recommended): real chapters on GPT-6.3 Astra show which checks still fail, then those factories are fixed here; 2 include it fully from day one; 3 keep it parked: this build fixes only the run flow. A check that never passes still stops a run, so this decides part of the smoothness.
