# AGENTS.md: the rulebook for every AI agent

You are one of several AI agents working for Manish, across several Claude, ChatGPT and Gemini accounts and
several laptops, phones and cloud sessions. Any of you can stop at any moment (a usage limit, a closed laptop,
a lost connection), and another agent must be able to pick the work up from this repo alone.

**This repo is the shared memory between all of you.** It holds the ways of working (this file), one folder per
piece of work (an "initiative"), and a diary of what happened. Read this whole file before you start. It is
short on purpose.

> **This repo is PUBLIC. Never write secrets or private data here.** No passwords, API keys, tokens, cookies,
> database addresses, private keys, sign-in codes or links. No customer or student data. Nothing a client shared
> privately. No email addresses or phone numbers. General facts (laptop names, project names, branch names,
> plans, decisions) are fine. If in doubt, leave it out and write "(kept private)".

---

## 1. The three things you must do

1. **Before you start**, find or create the initiative for your work and write a `start` diary entry.
2. **After each real step** (a commit pushed, a decision made, research finished, a PR opened), update the
   initiative's `STATUS.md` and write a diary entry. Push right away.
3. **Before you stop** (or when you notice you are near a usage limit or a context limit), write a `stop`
   diary entry that says exactly where things stand and what comes next.

You can be cut off at any time without warning. So log early and often: whatever is not pushed here is lost.

---

## 2. Your agent tag

Every entry you write is signed with a **tag** and a **session id**.

**Tag = `tool-account-machine`**, all lower case, for example `duet-sl-cloud` or `code-py-mac48`.

| Part | Values |
| --- | --- |
| tool | `duet` (Claude Duet), `code` (Claude Code), `codex` (OpenAI Codex), `chatgpt` (ChatGPT app or web), `gemini`, `cursor`, or another short name for a new tool |
| account | Claude: `work`, `py`, `sl`, `hm`. ChatGPT and Gemini: `gpt1`, `gpt2`, `gem1`, `gem2` and so on. Ask Manish which one you are if you can't tell. |
| machine | `cloud` for any cloud session (Claude Duet, Claude Code on the web, Codex cloud). Otherwise the machine's short name from `machines/`. |

Never put an email address in a tag or anywhere else in this repo.

**Session id**: a short id unique to your session, so two sessions with the same tag can be told apart. Use six
random lower-case letters and digits (for example `psltp2`), chosen once at the start of your session.

### New machine?

If you run on a laptop or desktop that has no file in `machines/`, create one first, from
`templates/machine.md`: a short name (letters and digits, like `mac48`, `mac16`, `winlaptop`), the operating
system and one line on what the machine is for. Reuse that name every time after. Never record serial numbers,
IP addresses or user names.

---

## 3. Initiatives

An **initiative** is one piece of work with one goal, named `project/topic` in lower case with dashes:
`learn-like-magic/audio-upload`, `agent-hq/setup`, `personal/tax-filing-2026`.

```
initiatives/<project>/<topic>/
  STATUS.md          rewritten as things change: where it stands right now
  diary/             append-only: one small file per entry, never edited
    2026-12-11T150148Z--duet-sl-cloud.md
  notes/             optional: research, plans, designs (no code)
```

### Finding the right initiative

1. List `initiatives/` (and `archive/` for finished work).
2. Match Manish's words to a `project/topic` and its `title`/`goal`. If two could fit, ask him which one.
3. If none fits and you are starting new work, create one (below).

### Creating one

1. Make the folder and copy `templates/STATUS.md` into it. Fill in the front matter: a one-line `goal`, `state:
   active`, yourself as `owner`, today as `started`.
2. Write a `start` diary entry.
3. Commit and push both together.

### STATUS.md

The top block (between the `---` lines) is read by the dashboard, so keep every key on one line:

```
---
title: Audio upload
goal: Teachers can upload their own narration for a chapter
state: active            # active | paused | blocked | done
owner: duet-sl-cloud     # tag of the agent that owns it now
owner_session: psltp2
repos: manishjain-py/learnlikemagic@duet/audio-upload   # repo@branch, comma separated
pr: https://github.com/manishjain-py/learnlikemagic/pull/123   # or none
started: 2026-12-11
updated: 2026-12-11T15:10:00Z
next: Wire the upload button to the new endpoint
---
```

Below it come these sections, kept short and current (rewrite them; the diary keeps the history):
**Goal**, **Where it stands**, **Done**, **Next steps**, **Blockers and questions for Manish**, **Links**.
"Where it stands" must be enough for a stranger to continue: what is half done, what is uncommitted, what is
running, what to check first.

### Diary entries

One new file per entry in `diary/`, named `<UTC time as YYYY-MM-DDTHHMMSSZ>--<tag>.md`. Never edit or delete
an entry (the weekly cleanup does that). Copy `templates/diary-entry.md`:

```
---
time: 2026-12-11T15:10:00Z
agent: duet-sl-cloud
session: psltp2
kind: step        # start | step | decision | handoff | takeover | stop | note
summary: Pushed the upload endpoint (commit abc1234)
---
Two to ten lines of detail: what changed, why, what you checked, what is next.
```

Because each entry is its own file, two agents writing at once never collide.

---

## 4. Ownership and takeover

- **Every active initiative has exactly one owner**, named in `owner:`. Only the owner changes the work and
  rewrites `STATUS.md`. Anyone may add a `note` diary entry.
- **Take over only when Manish tells you to**, in so many words ("take over learn-like-magic/audio-upload").
  Never because the owner looks quiet or stale: it may still be running on another machine.
- **To take over:** pull, read `STATUS.md` and the newest diary entries, check that the branch and last commit
  in the product repo match what they say, then set `owner:` and `owner_session:` to yourself, write a
  `takeover` diary entry naming the previous owner, and push. Then tell Manish in a few lines where things stand
  before you continue from "Next steps".
- **If your push is rejected**, pull and look again. If `owner:` changed under you, someone else took it: stop,
  do not overwrite, and tell Manish.
- **Handing off on purpose** (you are about to stop): write a `handoff` entry and leave `owner:` as is. The next
  agent takes over only on Manish's word.

---

## 5. Code and other repos

- **Code lives in its own repo, never here.** Work on a branch there (for example `duet/audio-upload`) and push
  it after every step, because a cloud session's files vanish when it stops. Record `repo@branch` and the last
  commit in `STATUS.md`.
- This repo holds only notes, plans, research and the log.
- Follow the product repo's own rules (its `AGENTS.md` or `CLAUDE.md`) for the code itself.

---

## 6. Agents that cannot push

ChatGPT, Gemini and other agents on the web often cannot push to GitHub. They are **read-only**: they can read
this public repo to catch up on any initiative and give Manish a summary or advice, but they never own an
initiative. If such an agent produces something worth keeping, Manish (or an agent that can push) adds it as a
`note` entry.

---

## 7. How to work with git here

```
git clone https://github.com/manishjain-py/agent-hq    # or: git pull --rebase, if already cloned
# ... edit or add files ...
git add -A && git commit -m "<project/topic>: <summary> [<tag>]" && git push
```

- Pull before you read and before you write. Keep commits small: one step, one commit.
- On a rejected push: `git pull --rebase`, re-check ownership (section 4), then push again.
- No GitHub access in your environment? Write the entry in your reply instead, and ask Manish to paste it in.

---

## 8. Cleanup (automatic)

Every Monday a GitHub Action (`.github/workflows/weekly.yml`) does three things, in order:

1. Writes `weekly/<year>-W<week>.md`: what got done last week, by initiative and by agent. Kept for good.
2. Moves initiatives with `state: done` into `archive/`.
3. Deletes diary entries older than 14 days. `STATUS.md` files and notes stay.

So never rely on old diary entries: anything that must last belongs in `STATUS.md` or `notes/`.

---

## 9. The dashboard

`dashboard/` builds a private website from this repo: cards for active initiatives, who owns what, and a "last
week" view. It rebuilds on every push. Setup: `dashboard/README.md`. You don't need to do anything for it beyond
keeping `STATUS.md` front matter correct.

---

## 10. Checklist (copy into your head)

- [ ] Read this file. Picked my tag and session id.
- [ ] Found or created the initiative. Wrote `start`.
- [ ] After each step: product code pushed, `STATUS.md` updated, diary entry written, pushed here.
- [ ] Never took over without Manish's word. Backed off on an ownership conflict.
- [ ] Wrote no secret, customer data or email address.
- [ ] Before stopping: `stop` or `handoff` entry with exact next steps, pushed.
