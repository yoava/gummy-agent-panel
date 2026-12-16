---
status: closed
release: r13-gummy-rename
number: 150
size: S
prd: none
---

# TASK-150 — Agents run owner-approved steps

## Spec

Owner, 2026-12-16, in chat: adopt the autonomy rule (decision process, act
when all reviewers agree, bring him only non-trivial decisions) and change
AGENTS.md to match. The same rule governs the other Gummy repositories.

- AC-1: AGENTS.md section 6 lets an agent run a phase approval, tag, push or
  merge on the owner's yes for that item or his standing yes.
- AC-2: `runbooks/agent-work.md` defines the standing yes: unanimous
  decision-process reviewers (two model families at least), cheap to undo
  within a week, recorded in the task; never a split vote, a one-way step or
  protected governance; a relayed yes is not his.
- AC-3: Agents run steps themselves; owner decisions are W items with exact
  reply text in the session's live note.
- AC-4: Credentials are used only in place; reading, copying, creating or
  moving them, sign-ins, one-time codes, payments, terms and private files
  stay the owner's.
- AC-5: The constitution's merge clause matches, through owner patch 0001.

## Scope

Expected: `AGENTS.md`, `docs/current/runbooks/agent-work.md`,
`RELEASE_NOTES.md`, this record,
`docs/work/patches/owner-steps/0001-constitution-agent-merge-after-owner-yes.patch`.
Through the patch: `docs/current/constitution.md`.

Negative: no change to `.claude/settings.json`; `git push` keeps asking,
force-push, rebase, amend and hard reset stay denied.

## Plan

1. AGENTS.md and the runbook (owner's yes in chat).
2. Patch 0001 applied after the owner's yes for that patch; then close.

## Slices

| Key | Scope | Status |
| --- | --- | --- |
| guide | AGENTS.md, runbook | done |
| owner-steps | constitution patch 0001 | done |

## Run log

- 2026-12-16: patch 0001's apply was held by Claude Code's auto-mode check
  until the owner allows it.
- 2026-12-16: AGENTS.md kept at its 220-line cap by moving the standing-yes
  conditions to the runbook and shortening the `.claude/` layout line.

## Independent review

Reviewer: Codex (OpenAI), 2026-12-16, on ebf0c27 and patch 0001
Verdict: accepted

Findings, all fixed: the recommended default let a waiting step run before
the owner answered; a standing yes was not tied to the reviewed commit and
could cover a change to these rules; the release bullet still said a human
pushes. AC-4 and the patch text passed.

## Outcome

Accepted.

- [x] AC-1: `AGENTS.md` section 6 runs a phase approval, tag, push or merge
  on the owner's yes for that item or his standing yes; the release bullet
  pushes as section 6 allows.
- [x] AC-2: `runbooks/agent-work.md` defines the standing yes: unanimous
  reviewers from two families, cheap to undo within a week, recorded with
  the reviewed commit; never a split vote, a one-way step, protected
  governance or a change to these rules; a relayed yes is not his.
- [x] AC-3: the runbook has agents run every step; decisions are W items
  with exact reply text; a waiting step never runs on its default.
- [x] AC-4: the credential bullet allows in-place use only and keeps
  sign-ins, codes, payments, terms and private files the owner's.
- [x] AC-5: patch 0001 applied by the owner's allowance of the exact
  `git apply` command; the constitution's merge clause matches.
