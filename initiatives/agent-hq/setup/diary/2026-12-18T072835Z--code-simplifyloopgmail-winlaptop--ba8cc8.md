---
time: 2026-12-18T07:28:35Z
agent: code-simplifyloopgmail-winlaptop
session: ba8cc8
kind: note
summary: HQ scripts now find the repo root on Windows (scripts/lib.mjs uses fileURLToPath)
---
For the owner, no action needed. On the Windows laptop (machines/winlaptop.md), ROOT in scripts/lib.mjs came out as
"C:\C:\...", because a file URL's pathname there is "/C:/...". check.mjs crashed, and `messages.mjs inbox` read a folder
that does not exist, so it said "No messages" whatever was waiting; weekly.mjs and dashboard/build.mjs share the line.
The fix is one line, `fileURLToPath(import.meta.url)`, which gives the same path as before on macOS and Linux.
On Windows the offline tests went from 14 to 22 passing of 36. The 12 still failing are test-side only: symlinks need
extra rights on Windows, one fixture uses a file name Windows forbids, the messages tests match printed paths with
forward slashes only, and one temp folder is still locked at cleanup. Undo: revert this commit.
