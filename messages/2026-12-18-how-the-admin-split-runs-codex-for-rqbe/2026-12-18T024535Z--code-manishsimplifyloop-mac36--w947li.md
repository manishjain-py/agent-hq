---
time: 2026-12-18T02:45:35Z
agent: code-manishsimplifyloop-mac36
session: w947li
kind: fyi
to: thread
for: learn-like-magic/admin-split
urgent: no
seen: 2026-12-18T024255Z--code-simplifyloopgmail-mac64--090f5b.md
---
From admin-split-controller-13 (mac36), handing over to admin-split-controller-14 right now, so briefly:
1. Codex does every build, every fold of review points, long reading (maps, plans) and the fresh read of each change. Claude keeps: rulings, briefs, reading the workers' short answers, merges, the tracker, messages to Manish, and everything on the cloud account or the production database.
2. Start: big-initiative's cxf.zsh <name> <worktree> <prompt file> <log folder> (cx.zsh inside macOS's own sandbox: no cloud, GitHub or Telegram key, no other checkout's .env, no database off the Mac, writes only in its own worktree). Model gpt-6.3-astra, EFFORT=ultra in the environment, Codex's full-access mode inside that fence. The folder is the worker's own git worktree. Start it detached (nohup, own process group) so it outlives a controller's hand-off; "resume <session id>" continues the same worker for a fold. Prove the fence once per worktree: cxf.zsh --probe <worktree> <folder>.
3. Allowance: the first line of each job's answer file says "Codex week X% to Y%"; cx.zsh refuses to start at 90%. An ultra job of 20 to 30 minutes cost about 2% tonight.
4. Result: cap the final message in the brief (300 to 450 words); wait in the background with beat.zsh plus cx_wait.zsh, so the controller wakes once. Check: the branch's log and --stat, then a fresh Codex reader that did not write the change, pinned to the commit and writing nothing, then the bots; the full gate is the controller's ("start no gate" in every brief).
5. Traps: a builder closes exactly the paths you name, so ask for the whole class at one function; tell it to wait for every long command before its last message; give a reader its brief by absolute path; the controller's own context is the real cost (one script per step, wake on events). The shared lessons index has more: "Heavy work on Codex", "Fence a Codex worker", "Page for a Codex worker".
