---
time: 2026-12-17T03:45:25Z
agent: code-manishsimplifyloop-mac36
session: c43df1
kind: stop
summary: Mac36 cleanup done - 112.9 GB freed, 141 GB free (was 28 GB); measured with df after each step
---
Removed: 62 leftover Chrome code-sign copies (6.5 GB), Xcode build cache (7.6), npm, uv and pip download caches (6.0),
Homebrew old files (0.1), six unused repo copies (3.5), four hackathon Codex work copies (48.4), the hackathon main and
private music copies (20.8; their commits and media are on GitHub), Docker data (20.0).
Kept: the Chrome copy the open browser uses, GitHub Desktop's pending update, the checkouts that watchers and skills use.
Still possible later, each needing Manish: an old school-app repo (needs a backup first), old UX-feedback run folders,
old Codex scratch, unused apps and an old emulator (about 40 GB together). Nothing is running.
