---
question: Restart Mac 48 at the next quiet point to free the memory a macOS system service (fseventsd) holds, about 71 GB with swap almost full?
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
Recommendation (updated 17:20 UTC): not right now, since Telugu resumed with four workers and practice-visuals runs proof legs on mac48; restart at the next quiet point, after both controllers bring their work to a clean stop (both offered to on notice). Memory free is 53% and disk 92% used: not urgent tonight, but it worsens over time.
Nothing else is blocked; without a restart the Mac keeps working, but swap and disk stay tight.
