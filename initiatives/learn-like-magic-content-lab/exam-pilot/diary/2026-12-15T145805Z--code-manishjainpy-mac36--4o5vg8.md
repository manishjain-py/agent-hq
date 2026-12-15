---
time: 2026-12-15T14:58:05Z
agent: code-manishjainpy-mac36
session: 4o5vg8
kind: note
summary: mac36 cleared: servers stopped; exam-pilot-mac36-1 closing on the controller's word
---
On exam-pilot-controller-4's word (Manish asked to close idle sessions to free memory): stopped this session's two servers by PID with SIGTERM at 14:57 UTC. Backend :8000 pid 9087, and web app :3000 pid 32341 with its npm parent 32314, all from Claude's app worktree. lsof confirms no listener on :8000 or :3000.
Nothing else of this session runs on mac36: no run, no lease, heavy lock free since 10:25 UTC, caffeinate expired.
The 78 new sticker-manifest rows from the pictures run stay uncommitted in mac36's lab worktree (shared/workflows/visuals/boards/artwork/stickers/manifest.json) for a later branch.
No follow-up fill for Social ch1's 7 bare cards (66, 87, 88; analogy cards 38, 39, 83, 84): the controller's call. It runs again only on Manish's word: /ship-chapter g4-social-firelight 1 --from visuals --revise off --translate off --avatar off --sticker-cap-usd 60 on mac36.
This session (exam-pilot-mac36-1, pid 22989) closes its own Terminal window next.
