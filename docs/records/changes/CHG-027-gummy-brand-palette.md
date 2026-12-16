# CHG-027 — Gummy brand palette

**Status:** incorporated (2026-12-16)

## Intent

[ADR-017](../../current/adr/ADR-017-panel-css-and-forced-theme.md) gives
the panel's chrome the Gummy brand's colors and a Mint accent in place of
the mock's surfaces and Obsidian's accent. Task 149 implements it.

Affected: [PRD-001](../../current/product/PRD-001-chat-panel-and-sessions.md).

## ADDED requirements

None.

## MODIFIED requirements

### PRD-001

- **PRD-001.R34** — Theme.
  - Before: The Gummy Agent Panel shall draw its own chrome (the panel, the workflow view, their popovers, the board's tabs, the plugin's modals and the settings page, the page in Obsidian's mode whatever "Theme" is) in its own light and dark palettes, with Obsidian's accent color.
  - After: The Gummy Agent Panel shall draw its own chrome (the panel, the workflow view, their popovers, the board's tabs, the plugin's modals and the settings page, the page in Obsidian's mode whatever "Theme" is) in its own light and dark palettes, in the Gummy brand's colors.
  - Reason: owner decision 2026-12-16, ADR-017 Brand colors and Accent.

## REMOVED requirements

None.

## Design and migration impact

DES-003 token contract (brand tokens, `primary`, focus ring), DES-001
(fonts), ADR-012 (icon). No stored setting changes; the `Accent` prompt
color keeps Obsidian's accent (R33 unchanged).

## Incorporation

PRD-001 edited on owner approval; the record moves to
`docs/records/changes/` by
`make close DOC=docs/work/changes/CHG-027-gummy-brand-palette.md`.
