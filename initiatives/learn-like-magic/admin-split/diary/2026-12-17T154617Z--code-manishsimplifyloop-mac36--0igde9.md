---
time: 2026-12-17T15:46:17Z
agent: code-manishsimplifyloop-mac36
session: 0igde9
kind: step
summary: All three team tools run on the admin's own server; pull request 911 is in its final tests
---
Done since the takeover: the Usage pages and Teacher Feedback (form, queue, QA page) run on the admin's own server; with
UX Feedback all three team tools have moved. Both servers gave equal answers before each switch, and all 32 admin pages
opened without a fault after it. The admin server now checks its own ten tables at every release, and the admin repo
releases by itself on a merge.
In its final tests: pull request 911, with which the core lets go of those ten tables. It merges on green, with a backup
right before.
Waiting on Manish: one question, whether the lab's pull request 87 may merge.
