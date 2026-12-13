# Session reporting rollout

Manish approved the design in the 13 December 2026 interview. Keep HQ public for now. Agents record all
sessions, including quick chats. Supervisors cover their workers. Unknown identity fields never cause a
question. Require a verified HQ write and independent Telegram access before task work. Keep urgent and
routine delivery separate. No automatic commit reporting, notification forwarding or product build enforcement.
The [rulebook](../../../../AGENTS.md) and [onboarding guide](../../../../ONBOARDING.md) describe the operating procedure.

## What landed

Verified against the default branches on 13 December 2026. Where two commits are listed, revert the newer
one first to undo the reporting instructions. Follow the project’s normal review rules for the revert.
Do not remove shared support from HQ while other repos depend on it.

| Repo | Rollout commits, oldest first |
| --- | --- |
| agent-hq | 98888f2, 092ac97, 2148478, 9610fff, 76dfe9c, 9cb8d5f, a368364 |
| learnlikemagic | c2a8e409 (PR 890). Follow the PR’s timestamp reconciliation instructions before reverting |
| learnlikemagic-business | b4420c2, 65c88fa. Preserve the dated decision history |
| learnlikemagic-classroom | d5245fa, 9c330e2, 7417818 |
| learnlikemagic-content-lab | 353a9dcb (PR 80). Refresh idle checkouts after a merge |
| learnlikemagic-schools | f117991, 6587d57. Product work remains paused |
| learnlikemagic-marketing | f0b58ce, 3fc6722 |
| learnlikemagic-qa | 6a2ebc5, 6ae2df2 |
| learnlikemagic-code-reviews | e95fcf2, 4296a28 |
| learnlikemagic-code-quality-audit | 3e57053, 9601c37 |
| llm-competitive-wiki | 83cc6a0, 2af0fdf on master |

## Evidence and limits

- Ten project checkouts plus HQ matched the remote guide contents. Codex prompt rendering and the installed
  Gemini CLI context loader were checked on all eleven. The app requires its README setting and a root launch.
  Marketing routes through CLAUDE.md. These tests prove instruction discovery, not universal compliance.
- The fresh Classroom chat on mac36 completed the full cycle. The lab’s live access check passed for both
  routes without sending. The [cloud pilots](../../../../ONBOARDING.md#what-worked-in-the-13-december-2026-pilot)
  proved real writes to HQ. Neither pilot could deliver Telegram with the tested configuration.
  Do not claim verification for other machines, subscriptions or chat apps until a real delivery is confirmed.
- The app’s weekly launch protection was tested with simulated time, failure and rollback. An active machine
  must receive the update while idle before its next scheduled run. A forced repeat late in the day can
  change next week’s start time. The setup session did not enable a scheduler or launch production work.
- Special private tasks in the lab keep their restrictions. The supervisor records only permitted status.
  The check of actual shell sender prerequisites is in HQ section 7, before any successful network probe counts.
- Existing local edits in the app and QA checkouts were preserved. Stale checkouts need the new default branch
  before their sessions see these rules. The same applies to old worktrees and cloud snapshots.
