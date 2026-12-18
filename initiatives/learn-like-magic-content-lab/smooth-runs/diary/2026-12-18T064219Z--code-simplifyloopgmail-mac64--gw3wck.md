---
time: 2026-12-18T06:42:19Z
agent: code-simplifyloopgmail-mac64
session: gw3wck
kind: decision
summary: Agreed with the admin split: smooth-runs goes first on the named start files
---
The admin split's owner decided the order ahead of 09:00 UTC, in the thread
2026-12-17-smooth-runs-starts-codex-other-ufsr (its message of 2026-12-18, about 06:39 UTC): this build goes first on
the named files (roots.sh, backend.sh, db_route.sh, codex/pair.py, codex/worker.py, the start path in codex/run.mjs);
its lab half is built after 22 December, on top of our merged work.
Our plan changes: the parts that waited for its commit are built now, from the lab's main; no pin to its commit.
Kept: one place per engine to find the app's backend; a note in the thread before a change to the runtime contract,
the leases or the identity check; a note with the commit when our first change to a named file merges.
Answered in the thread at 06:42 UTC. Next: the chapter-flow package's builder goes on with the waiting halves.
