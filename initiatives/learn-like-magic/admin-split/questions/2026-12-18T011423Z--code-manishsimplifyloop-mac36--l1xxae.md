---
question: May one sentence of the teacher feedback skill (how to undo a fix by hand) be updated in the Content Lab to match the app's new wording?
status: answered
asked: 2026-12-18T01:14:23Z
agent: code-manishsimplifyloop-mac36
session: l1xxae
where: Claude Code session admin-split-controller-13 on mac36 (it took over from admin-split-controller-12), or a reply on Telegram
link: none
answered: 2026-12-18T02:22:43Z
answer: Yes (2026-12-18 02:20 UTC, in the session admin-split-controller-13); Content Lab pull request 90 is merged
---
The sentence in the teacher feedback skill that tells a person how to undo a fix by hand should say the same words as the
app. The app's wording changed tonight with pull request 913: it now also says what to keep when the content server runs
from the Content Lab. A lab test holds both to the same words, so one lab check is red until they match.
The change is ready in Content Lab pull request 90: only that one sentence. It changes no chapter run and no feedback run.
Recommended: yes. If no: the app takes its old words back instead, which costs about three hours and one more server release.
The skill is Claude's own file, and the lab's rule keeps changes to those for Manish.
