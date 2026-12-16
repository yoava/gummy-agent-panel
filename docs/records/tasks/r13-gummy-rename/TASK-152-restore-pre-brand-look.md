---
status: closed
release: r13-gummy-rename
number: 152
size: M
prd: PRD-001.R34
---

# TASK-152 — Restore the pre-brand look

## Spec

Owner decision, 2026-12-17, in chat after testing the 1.0.0 draft in his
vault: keep the font, background and text colors as they were before the
brand, and the earlier icon, which is light like Obsidian's other ribbon
icons. The Gummy name stays. Governing: CHG-028, ADR-017 and ADR-012 as
before CHG-027.

- AC-1: `styles.css`, `src/fonts.ts`, `src/state/fonts.ts`,
  `src/state/agent-icon.ts` and their tests equal their state before the
  brand change (TASK-149); the README lockup and the name stay.
- AC-2: Interface text is Geist, code Geist Mono
  (`@fontsource-variable/geist` and `geist-mono` 5.3.0, as screened before);
  Rubik is gone from `package.json`, the lockfile, notices, LEGAL.md and the
  README attribution.
- AC-3: ADR-017, ADR-012, DES-001, DES-003, PRD-001.R34, SECURITY.md and
  DEVELOPMENT.md read as before CHG-027, the name excepted.
- AC-4: The 1.0.0 notes no longer describe Gummy's look.
- AC-5: `make verify` passes.

## Scope

Files: AC-1 to AC-4. Negative scope: the plugin name, the README lockup,
the brand SVGs in `docs/images/brand/`, records of TASK-149 and CHG-027.
`package.json` and `package-lock.json` change only back to their screened
pre-brand contents, on the owner's instruction to restore the font.

## Plan

Reverse the TASK-149 code and doc changes by patch, restore ADR-017 and
ADR-012 from before the brand approval, and edit the README font line and
the 1.0.0 notes by hand.

## Run log

- `npm ci`, `npm run build`, `npm test` (1888 pass) and `make docs` passed
  on macOS before review; `make verify` passed on the final tree.

## Independent review

Reviewer: Fable (Claude family) on the staged diff. Other families could
not run on 2026-12-17: Codex answered "You hit your spend cap", Gemini
(agy) "Individual quota reached", Grok "free Grok Build usage limit".
First pass: one blocking finding (the 1.0.0 notes no longer matched the
pushed tag), resolved by recording the re-cut condition in Decision.

Verdict: accepted

## Decision

Owner, 2026-12-17: restore the pre-brand look, keep the name.

1.0.0 is re-cut from this tree, so its notes change in place: the tag on
GitHub points at a draft release that was never published, and the owner
retags it only after testing this build in his vault (his yes for the
retag). If he does not retag, an *Unreleased* entry for the restore is
added and 1.0.0 keeps the brand look.

## Outcome

- [x] AC-1: restored by reverse patch of the brand commit.
- [x] AC-2: Geist packages back at 5.3.0; Rubik references gone.
- [x] AC-3: ADR-017 and ADR-012 restored from before the brand approval;
  the others by the reverse patch.
- [x] AC-4: the look entry is gone from the 1.0.0 notes and its lead.
- [x] AC-5: see Run log and the final `make verify`.
