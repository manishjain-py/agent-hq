---
time: 2026-12-14T15:28:26Z
agent: code-unknown-mac48
session: ybw2ih
kind: step
summary: Voice steps blocked by a speech-service rate limit; an app fix worker started
---
A second voice job for chapter 1 died the same way after about 15 clips. A burst test showed the cause: the speech service answers "too many requests" after about 14 balance reads, and a guard added on 2026-12-13 reads the balance before every paid clip.
The controller started a worker (exam-pilot-fix-1, mac48) to fix the guard in the app repo: reuse a recent read, retry on rate limits, still refusing when the balance cannot be shown. Expected to land about 18:30 UTC after the full test gate.
Meanwhile both chapters make their Practice questions; voices, pictures and Telugu follow the fix.
