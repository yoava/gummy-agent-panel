---
status: closed
release: r13-gummy-rename
number: 149
size: L
prd: PRD-001.R34
---

# TASK-149 — Apply the Gummy brand

## Spec

Owner decision 2026-12-16: the Gummy kit (`yoava/gummy-brand` commit
`8a8c17e`) is the panel's brand, before 1.0.0 ships. Governing:
ADR-017 (Brand colors, Accent, Typography), ADR-012 (icon), CHG-027.

- AC-1: Ribbon, view and menu icon is the kit's `agent-panel-current.svg`,
  drawn in `currentColor`.
- AC-2: README opens with the product lockup, alt text "Gummy Agent Panel",
  readable on GitHub's light and dark backgrounds.
- AC-3: Both palette blocks carry the ADR-017 Brand colors values; every
  brand text pair passes 4.5:1 in `tests/palette.test.mjs`.
- AC-4: Filled action buttons use the `primary` tokens; Mint fills no
  Allow, Deny, Submit or Send button.
- AC-5: Interface text is Rubik (`@fontsource-variable/rubik` 5.3.1),
  code Geist Mono; Geist is gone from `package.json`, notices, LEGAL.md and
  the README attribution.
- AC-6: The `Accent` prompt color still follows Obsidian's accent.
- AC-7: `make verify` passes; README screenshots retaken in both modes.

## Scope

Files: `src/state/agent-icon.ts`, `src/fonts.ts`, `src/state/fonts.ts`,
`styles.css`, `tests/styles.test.mjs`, `tests/palette.test.mjs`,
`tests/state-fonts.test.mjs`, `tests/state-agent-icon.test.mjs`,
`tests/architecture.test.mjs`, `tests/bundle-licenses.test.mjs`,
`esbuild.config.mjs` (license notice), `docs/images/brand/` (lockup SVGs),
README.md, ADR-017 (corrections after review), SECURITY.md, DEVELOPMENT.md, LEGAL.md, DES-001, DES-003,
PRD-001 (CHG-027), RELEASE_NOTES.md, `package.json` (ask-first; the owner
installs, the lockfile is protected).

Not in scope: plugin id, CSS namespace, command ids, settings keys,
functional colors (status, diff, prompt colors, categories, code), the
character art, Obsidian's own controls.

## Plan

1. Owner accepts ADR-017, ADR-012 and CHG-027.
2. Owner swaps the font package (exact command in the handover).
3. Icon, lockup, palette tokens, primary buttons, font family; tests first
   for the token values and pairs.
4. `make verify` on the final tree; Obsidian check in both modes with
   screenshots; review by another model family.

## Dependency screen

| Package | Version | Maturity | Security review | Risk | License | Lockfile reviewed by |
| --- | --- | --- | --- | --- | --- | --- |
| `@fontsource-variable/rubik` | 5.3.1 exact, published 2026-12-06 (past the 7-day rule) | fontsource, the font-files repository Geist came from | no JavaScript, scripts or dependencies; `.woff2` data only; `npm audit --omit=dev` 0, `npm audit signatures` 343 verified; lockfile integrity matches the registry | ADR-017 Typography table, highest 10 (bundle size, accepted) | OFL-1.1, no Reserved Font Name, © 2015 The Rubik Project Authors | Yoav Aharoni, who ran the swap 2026-12-16 after approving ADR-017 (`dbd3951`); the diff only removes Geist and adds Rubik |

## Run log

- 2026-12-16: light `ok` and `added` measured 4.50:1 on their soft fills over
  paper; darkened to `#127745`, hue kept (ADR-017 Brand colors records the
  exception).
- 2026-12-16: the rename's single-line search missed 17 requirement
  subjects split across lines and LEGAL.md's name; fixed in `c029a34` and
  here.

## Independent review

Reviewer: Codex (OpenAI), 2026-12-16
Verdict: accepted

On the uncommitted diff: three focus indicators
still drew in translucent Mint (1.08 to 1.36:1 on paper), the settings
"Details" label was Mint text (1.60:1), the checkbox mark was paper on Mint
(1.60:1), the icon test accepted a solid Compact icon and a glyph without
`fill-rule="evenodd"`, Rubik was registered at `100 900` though its axis is
`300 900`, and ADR-017, DES-001 and DES-003 kept old formulas, aliases and
ratios. All fixed; new guards in `tests/palette.test.mjs` fail any `:focus`
indicator not in `focus` and any action button not in `primary` or reading
the accent; the icon test pins the kit path's SHA-256.

## Decision

Status: accepted (standing yes, 2026-12-16)
Tier: Light - an unpushed commit, undone by a revert; touches only the owner
until the 1.0.0 release, which stays his.
Review: 2027-01-16

Decision: land the diff, with its four ADR-017 corrections counted as
approved under the owner's standing yes (`runbooks/agent-work.md`), in one
commit with the retaken screenshots and this record closed.
Options: A land with screenshots and the closed task; B land now, close
later; C hold for named defects; D the ADR edits need the owner's own yes.
Votes: Claude A. Codex C (30 of 30), blockers: DES-003's focus line still
named the accent, no dependency screen here, this decision unrecorded; all
three fixed; Codex re-voted A (30 of 30). Unanimous: A.
Prediction: no revert of this commit before the review date, 85%.

## Outcome

Accepted.

- [x] AC-1: `src/state/agent-icon.ts` draws the kit path in `currentColor`
  with `fill-rule="evenodd"`; `tests/state-agent-icon.test.mjs` pins its
  SHA-256.
- [x] AC-2: `README.md` opens with a `<picture>` of the color lockup and the
  white one for dark mode, alt "Gummy Agent Panel".
- [x] AC-3: both palette blocks in `styles.css` carry ADR-017's values;
  `tests/palette.test.mjs` passes every brand text pair at 4.5:1.
- [x] AC-4: card-footer primary, report-link primary and composer send use
  `primary` on `on-primary`; the palette test fails an action button in
  Mint or the accent.
- [x] AC-5: `package.json` lists geist-mono 5.3.0 and rubik 5.3.1 only;
  `tests/bundle-licenses.test.mjs` expects each notice once; LEGAL.md and
  the README attribution name Rubik and Geist Mono.
- [x] AC-6: `--ai-agent-panel-host-accent` is `var(--interactive-accent)`
  and the Accent prompt tokens mix it.
- [x] AC-7: `make verify` passed on Linux on a copy of this tree;
  `docs/images/panel-dark.png` and `panel-narrow-light.png` retaken from
  the branch build in a throwaway Obsidian 1.15.1 instance, driven over its
  debugging port, with a scripted copy of the fake CLI (no login, no
  network).
