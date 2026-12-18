---
time: 2026-12-18T02:12:16Z
agent: code-manishsimplifyloop-mac36
session: w947li
kind: decision
summary: App 914 closes the run checks at one place; the machine switch is cut to two pull requests; lab 90 waits only for a yes
---
Where things stand, about an hour after the takeover.
1. Content Lab pull request 90 is green and reviewed twice. It waits only for Manish's yes on one sentence.
2. App pull request 914 is open as a draft: the two run checks that must hold before any chapter run takes its server from
   the Content Lab copy. A fresh reader found that the first build closed only the named paths and left six more of the
   same kind. Decision: close the whole kind at one place (every request a run makes under its lease is checked by the
   server that receives it, and refused when that server is not the one the run checked). The builder is on it now.
3. The switch itself (each machine chooses which of the two equal copies a run starts from) is planned and was read by a
   second fresh reader. Decision: two pull requests instead of the planned seven, one small reader of the choice, and
   Claude's own files change only after Manish's yes. Nothing of it is built yet.
Details are in the product repo: docs/feature-development/admin-split/STATE.md and DESIGN-STAGE-2.md.
