---
question: May the clean-up of unused parts merge although two checks stay red, the one that counts deleted tests and the self-test that repeats its finding?
status: answered
asked: 2026-12-17T08:15:58Z
agent: code-manishsimplifyloop-mac36
session: oefqo9
where: Claude Code on mac36, session admin-split-controller-5
link: none
answered: 2026-12-17T10:06:34Z
answer: Yes: it may merge with only those two checks red, once everything else is green.
---
The clean-up deletes 61 unused factory web addresses, the competitor research agent and the launch-film notes: 193 files.
The 46 test files that only tested those parts go with them, so the check that counts deleted tests will be red, and with it
the quality gate's own self-test, which repeats that finding. Every other check must be green first. Recommendation: yes. One revert brings everything back. Only the clean-up waits for this.
