---
status: closed
release: r13-gummy-rename
number: 148
size: M
prd: none
---

# TASK-148 — Rename the plugin to Gummy Agent Panel

## Spec

The owner named the plugin "Gummy Agent Panel", part of the Gummy product
suite, on 2026-12-16, and renamed the repository to `yoava/gummy-agent-panel`.
ADR-012 keeps the identity vendor-neutral and the id permanent; the rename
goes into 1.0.0 before that release is published.

- AC-1: `manifest.json` `name` is "Gummy Agent Panel"; `id` stays
  `ai-agent-panel`.
- AC-2: Every user-facing string that named the plugin (view title, ribbon
  tooltip, hover-link source, Settings text, notices, errors, console
  prefix) says "Gummy Agent Panel"; command ids, view types, CSS classes and
  tokens, settings keys, data paths and the `FontFace` family names are
  unchanged.
- AC-3: Repository links (README badges and install steps, `package.json`
  repository, bugs and homepage, issue templates, `SECURITY.md`,
  `CODE_OF_CONDUCT.md`, `DEVELOPMENT.md`, release notes) name
  `yoava/gummy-agent-panel`.
- AC-4: The README leads with the Gummy promise and the product one-liner and
  keeps the unofficial and trademark text.
- AC-5: Current documents use the new name: PRDs, designs, ADR-012 (name
  decision rewritten in place), ADR-017, `LEGAL.md`, `COMPARISON.md`,
  `plan.md`, `AGENTS.md`, `CLAUDE.md`, and the constitution through the
  owner patch. Records and research stay as written.
- AC-6: `make verify` passes on the final tree.

## Scope

Expected: `manifest.json`, `src/`, `styles.css` (header comment), `tests/`
(asserted strings), `README.md`, `RELEASE_NOTES.md`, `package.json`, `.github/ISSUE_TEMPLATE/`,
`SECURITY.md`, `CODE_OF_CONDUCT.md`, `AGENTS.md`, `CLAUDE.md`,
`docs/current/` except protected files, `docs/work/changes/CHG-003`, and
the owner patch `docs/work/patches/gummy-rename/`, which carries
`eslint.config.mjs` (the sentence-case exception for the name) and the
constitution's heading.

Not in scope: the plugin id and every stored identifier listed in AC-2; the
npm package name (`package-lock.json` is protected and the name never
ships); `docs/records/` and `docs/work/research/`; publishing the 1.0.0
release, pushing, and the community directory listing (owner actions).

## Plan

1. Repository links, one `chore` commit.
2. Owner patch for the protected files; the owner applies and commits it.
3. The rename: replace "AI Agent Panel" with "Gummy Agent Panel" except
   where followed by " Geist" (font families), rewrite ADR-012's name line,
   add the README positioning from the Gummy brand note, release notes.
   Check that every changed code line differs from the old only by the name.
4. `make verify`; independent review by Codex.

## Run log

- Lint fails on the new name until the owner patch lands: the sentence-case
  exception in `eslint.config.mjs` names the plugin.

## Independent review

Reviewer: Claude Opus 5.5 subagent with a fresh context
Verdict: accepted

Codex could not start in the session's sandbox, so the reviewer is the same
model family. It applied the owner patch in a scratch copy: `eslint .
--max-warnings 0` exit 0; `npm test` 1887 of 1888, the miss being the
sandbox's `/tmp` to `/private/tmp` in `bash.test.mjs`. It confirmed no
renamed string is a stored or matched identifier (the hover-link source is
keyed by the view type) and that hotkeys survive, being keyed by
`<id>:<command-id>`.

- Fixed: `.github/ISSUE_TEMPLATE/bug_report.yml:28` kept the old name.
- Follow-up, owner: the community directory's listing name must follow the
  manifest before the README's "search Gummy Agent Panel" works (brief step
  6, "Check for new releases").

## Outcome

Accepted.

- [x] AC-1: `manifest.json` name "Gummy Agent Panel", id `ai-agent-panel`.
- [x] AC-2: every changed line in `src/`, `styles.css` and `manifest.json`
  differs from the old only by the name (checked by swapping the name back
  and comparing); `FAMILY_UI`, `FAMILY_MONO` and `styles.css:33-34` keep the
  Geist family names; the reviewer found no renamed string used as a key.
- [x] AC-3: commit 3e5ea3b; the old repository name remains only in the npm
  package name, the redirect note in `RELEASE_NOTES.md`, records and research.
- [x] AC-4: `README.md` opens with the promise and one-liner; the unofficial
  and trademark paragraph is unchanged.
- [x] AC-5: `grep "AI Agent Panel" docs/current` finds only the Geist family
  names; constitution heading through the owner commit f5dc526.
- [x] AC-6: `make verify` passed on Linux on a copy of this tree:
  86 policy tests OK, 1888 of 1888 plugin tests, `verify: OK`. On macOS the
  policy-script tests fail on GNU-only commands in the scaffold, unchanged
  by this task; the fix goes to gummy-asdlc.
