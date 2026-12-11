# AGENTS.md: the rulebook for every AI agent

You are one of several AI agents working for Manish, across several Claude, ChatGPT and Gemini accounts and
several laptops, phones and cloud sessions. Any of you can stop at any moment (a usage limit, a closed laptop,
a lost connection), and another agent must be able to pick the work up from this repo alone.

**This repo is the shared memory between all of you.** It holds the ways of working (this file), one folder per
piece of work (an "initiative"), a diary of what happened, and the questions waiting on Manish. Read this whole
file before you start. It is short on purpose.

> **This repo is PUBLIC. Never write secrets or private data here.** No passwords, API keys, tokens, cookies,
> database addresses, private keys, sign-in codes or links. No customer or student data. Nothing a client shared
> privately. No email addresses or phone numbers. General facts (laptop names, project names, branch names,
> plans, decisions) are fine. If in doubt, leave it out and write "(kept private)".

---

## 1. The four things you must do

1. **Before you start**, find or create the initiative for your work and write a `start` diary entry (or a
   `takeover` entry if Manish told you to take it over).
2. **After each real step** (a commit pushed, a decision made, research finished, a PR opened), update the
   initiative's `STATUS.md` and write a diary entry. Push right away.
3. **Whenever you ask Manish something and wait for his answer**, write it as an open question (section 5) so
   it shows on his "Needs input" page. Mark it answered as soon as he answers.
4. **Before you stop** (or when you notice you are near a usage limit or a context limit), write a `stop`
   diary entry that says exactly where things stand and what comes next.

You can be cut off at any time without warning. So log early and often: whatever is not pushed here is lost.

---

## 2. Who you are: tag and session id

Every file you write is signed with a **tag** and a **session id**.

**Tag = `tool-account-machine`**, all lower case, for example `duet-simplifyloopgmail-cloud` or `codex-manishjainpy-mac48`.

| Part | Values |
| --- | --- |
| tool | `duet` (Claude Duet), `code` (Claude Code), `codex` (OpenAI Codex), `chatgpt` (ChatGPT app or web), `gemini`, `cursor`, or another short name for a new tool |
| account | The account's full name, as Manish calls it, in lower case letters and digits with no dots, dashes or underscores, for example `manishjainpy`. When two accounts would share a name, add the provider or domain so each is unique: the Gmail account is `simplifyloopgmail` and the company account is `manishsimplifyloop`. Never write a whole email address. |
| machine | `cloud` for any cloud session (Claude Duet, Claude Code on the web, Codex cloud). Otherwise the laptop's or desktop's name from `machines/`. |

Manish's starter prompt usually tells you your account and machine. If it doesn't and you can't tell, ask him
once, in the same message as anything else you need to ask. Never put an email address in a tag or anywhere
else in this repo.

**Session id**: six random lower-case letters and digits (for example `psltp2`), chosen once at the start of
your session, so two sessions with the same tag can be told apart.

### Registering a machine

If you run on a laptop or desktop, look in `machines/` for its file. If there is none:

1. Pick a short name from its kind and memory or model, letters and digits only: `mac48` (a Mac with 48 GB),
   `mac16`, `winlaptop`, `pixel8`. If you can't tell what the machine is, ask Manish for a name.
2. Make sure no existing file describes the same machine under another name.
3. Copy `templates/machine.md` to `machines/<name>.md`, fill it in, and push it with the commit message
   `machines: add <name> [<tag>]`.

Never record serial numbers, IP addresses or user names.

---

## 3. Initiatives

An **initiative** is one piece of work with one goal, named `project/topic` in lower case with dashes:
`learn-like-magic/audio-upload`, `agent-hq/setup`, `personal/tax-filing-2026`.

```
initiatives/<project>/<topic>/
  STATUS.md          rewritten as things change: where it stands right now
  diary/             append-only: one small file per entry, never edited
  questions/         one file per question waiting on Manish (section 5)
  notes/             optional: research, plans, designs (no product code)
```

### Finding the right initiative

1. List `initiatives/` (and `archive/` for finished work).
2. Match Manish's words to a `project/topic` and its `title`/`goal`. If two could fit, ask him which one.
3. If none fits and you are starting new work, create one.

### Creating one

1. Make the folder and copy `templates/STATUS.md` into it. Fill in the front matter: a one-line `goal`,
   `state: active`, yourself as `owner`, today as `started`.
2. Write a `start` diary entry.
3. Commit and push both together.

### STATUS.md

The top block (between the `---` lines) is read by the dashboard, so keep every key on one line:

```
---
title: Audio upload
goal: Teachers can upload their own narration for a chapter
state: active            # active | paused | blocked | done
owner: duet-simplifyloopgmail-cloud     # tag of the agent that owns it now
owner_session: psltp2
repos: manishjain-py/learnlikemagic@duet/audio-upload   # repo@branch, comma separated
last_commit: abc1234     # newest pushed commit on that branch
pr: https://github.com/manishjain-py/learnlikemagic/pull/123   # or none
started: 2026-12-11
updated: 2026-12-11T15:10:00Z
next: Wire the upload button to the new endpoint
---
```

Below it come these sections, kept short and current (rewrite them; the diary keeps the history):
**Goal**, **Where it stands**, **Done**, **Next steps**, **Blockers and questions for Manish**, **Links**.

- "Where it stands" must be enough for a stranger to continue: what is half done, uncommitted or running,
  and what to check first.
- Anything that must outlast two weeks belongs in `STATUS.md` or `notes/`, never only in the diary (section 9).
- If the next steps are all Manish's, say so plainly ("Nothing for an agent to do until Manish ..."), so the
  next agent knows to report and stop rather than invent work.

### Diary entries

One new file per entry in `diary/`, named `<time>--<tag>--<session>.md`, where `<time>` is UTC as
`YYYY-MM-DDTHHMMSSZ`. Never edit or delete an entry (the weekly cleanup does that). Copy
`templates/diary-entry.md`:

```
---
time: 2026-12-11T15:10:00Z
agent: duet-simplifyloopgmail-cloud
session: psltp2
kind: step        # start | step | decision | question | handoff | takeover | stop | note
summary: Pushed the upload endpoint (commit abc1234)
---
Two to ten lines of detail: what changed, why, what you checked, what is next.
```

Get both time formats from one clock reading, so they match:

```
date -u +%Y-%m-%dT%H%M%SZ     # for the file name
date -u +%Y-%m-%dT%H:%M:%SZ   # for time: and updated:
```

Because each entry is its own file, named with your tag and session, two agents writing at once never collide.

---

## 4. Ownership and takeover

- **Every active initiative has exactly one owner**, named in `owner:`. Only the owner changes the work and
  rewrites `STATUS.md`. Anyone may add a `note` diary entry.
- **Take over only when Manish tells you to**, in so many words ("take over learn-like-magic/audio-upload").
  Never because the owner looks quiet or stale: it may still be running on another machine.
- **To take over:**
  1. Pull. Read `STATUS.md`, its open questions and the newest diary entries.
  2. Check that `repos:` and `last_commit:` match the branch in the product repo. If they don't, tell Manish
     what you found before going on.
  3. In `STATUS.md`, set `owner:`, `owner_session:` and `updated:`, and add a line to "Where it stands"
     saying you took over from whom. Change `next:` only if the next step changed.
  4. Write a `takeover` diary entry (instead of `start`) naming the previous owner and what you checked.
  5. Open questions asked by the previous owner are now yours: re-ask them in your own session if Manish has
     not answered them yet, and update each file's `where:` (section 5).
  6. Push. Then tell Manish in a few lines where things stand before you continue from "Next steps".
- **If your push is rejected**, pull and look again. If `owner:` changed under you, someone else took it: stop,
  do not overwrite, and tell Manish.
- **Handing off on purpose** (you are about to stop): write a `handoff` entry and leave `owner:` as is. The next
  agent takes over only on Manish's word.

---

## 5. Questions waiting on Manish ("Needs input")

Manish wants one page listing every question an agent is waiting on him for, and where to go to answer it.
So **every time you ask Manish something and wait for the answer**, also do this:

1. Create `initiatives/<project>/<topic>/questions/<time>--<tag>--<session>.md` from
   `templates/question.md`:

   ```
   ---
   question: Should uploads be limited to 10 MB?
   status: open                # open | answered
   asked: 2026-12-11T15:20:00Z
   agent: duet-simplifyloopgmail-cloud
   session: psltp2
   where: Claude Duet on the simplifyloopgmail account, task "Audio upload"
   link: none                  # a link that opens this session, if your tool has one
   answered:
   answer:
   ---
   Two to five lines: the options, your recommendation, and what is blocked until he answers.
   ```

   - `question` is one plain sentence he can understand without opening anything.
   - `where` says exactly where he answers you: the app, the account, the machine, and the session's or
     task's title. `link` only ever opens the session itself; never a sign-in link or a link with a code.
2. Write a `question` diary entry and push both.
3. **When he answers** (in your session), set `status: answered`, fill `answered:` with the time and `answer:`
   with a one-line summary, write a `decision` diary entry, and push. The question then drops off his page.
4. If he answers somewhere else, or tells any agent that a question is settled or no longer matters, that
   agent may mark it answered the same way, with the answer as he gave it.

Never delete an open question. The weekly cleanup removes answered ones after 14 days.

---

## 6. Code and other repos

- **Product code lives in its own repo, never here.** Work on a branch there (for example
  `duet/audio-upload`) and push it after every step, because a cloud session's files vanish when it stops.
  Record `repos:` and `last_commit:` in `STATUS.md`.
- This repo holds only notes, plans, research, questions and the log, plus its own small tools
  (`scripts/` and `dashboard/`), which belong to the `agent-hq/setup` initiative.
- Follow the product repo's own rules (its `AGENTS.md` or `CLAUDE.md`) for the code itself.

---

## 7. Agents that cannot push

ChatGPT, Gemini and other agents on the web often cannot push to GitHub. They are **read-only**: they can read
this public repo to catch up on any initiative and give Manish a summary or advice, but they never own an
initiative. If such an agent has a question for Manish, it asks him in its own chat. If it produces something
worth keeping, Manish (or an agent that can push) adds it as a `note` entry.

---

## 8. How to work with git here

```
git clone https://github.com/manishjain-py/agent-hq    # or: git pull --rebase, if already cloned
# ... edit or add files ...
node scripts/check.mjs                                  # optional: catches format mistakes
git add -A && git commit -m "<project/topic>: <summary> [<tag>]" && git push
```

- Pull before you read and before you write. Keep commits small: one step, one commit.
- Commit messages start with the initiative (`learn-like-magic/audio-upload: ...`), or `machines:` for a
  machine file, and end with your tag in brackets.
- On a rejected push: `git pull --rebase`, re-check ownership (section 4), then push again.
- No GitHub access in your environment? Write the entry in your reply instead, and ask Manish to paste it in.
- `dashboard/dist/` is build output and never committed; ignore it.

---

## 9. Cleanup (automatic)

Every Monday a GitHub Action (`.github/workflows/weekly.yml`) does four things, in order (the dashboard
then redeploys):

1. Writes `weekly/<year>-W<week>.md`: what got done last week, by initiative and by agent. Kept for good.
2. Moves initiatives with `state: done` into `archive/`.
3. Deletes diary entries older than 14 days.
4. Deletes answered questions older than 14 days. Open questions stay.

`STATUS.md` files and `notes/` are never deleted.

---

## 10. The dashboard

The [live dashboard](https://dzf1km93hjhtv.cloudfront.net/) shows current initiatives, owners and recent activity.
[Needs input](https://dzf1km93hjhtv.cloudfront.net/input.html) lists open questions and where Manish can answer them.
Keep status and question front matter current. A push to `main` rebuilds the public site.
The [hosting guide](dashboard/README.md) covers deployment, the private S3 origin and teardown.

---

## 11. Checklist

- [ ] Read this file. Know my tag (tool-account-machine) and picked a session id. Machine registered.
- [ ] Found or created the initiative. Wrote `start` (or `takeover`, on Manish's word only).
- [ ] After each step: product code pushed, `STATUS.md` updated (incl. `last_commit`), diary entry written, pushed here.
- [ ] Every question I wait on Manish for is a question file; answered ones marked answered.
- [ ] Backed off on an ownership conflict.
- [ ] Wrote no secret, customer data or email address.
- [ ] Before stopping: `stop` or `handoff` entry with exact next steps, pushed.
