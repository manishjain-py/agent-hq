---
question: Restart Mac 48 now to free the memory a macOS system service (fseventsd) holds, about 71 GB with swap almost full?
status: open
asked: 2026-12-15T15:00:09Z
agent: code-unknown-mac48
session: 7ju6xm
where: Claude Code on mac48, Terminal session exam-pilot-controller-4
link: none
answered:
answer:
---
Closing idle sessions freed about 2 GB; the system service holds far more (swap 40.7 of 42 GB used, disk 91% full, 73 days up), and only a restart frees it.
Recommendation: restart now, while the pilot is paused and the Telugu and practice-visuals controllers have just started; the controller prepares the resume steps first.
Nothing else is blocked; without a restart the Mac keeps working, but swap and disk stay tight.
