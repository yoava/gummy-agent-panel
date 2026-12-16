# CHG-028 — Restore the pre-brand look

**Status:** incorporated (2026-12-17)

## Intent

The owner tried the Gummy palette in his vault and kept the panel's earlier
look: neutral light and dark palettes, Obsidian's accent, Geist, and the
line icon that matches Obsidian's ribbon. The Gummy name stays.
[ADR-017](../../current/adr/ADR-017-panel-css-and-forced-theme.md) returns
to its text before CHG-027; Task 152 implements it.

Affected: [PRD-001](../../current/product/PRD-001-chat-panel-and-sessions.md).

## ADDED requirements

None.

## MODIFIED requirements

### PRD-001

- **PRD-001.R34** — Theme.
  - Before: The Gummy Agent Panel shall draw its own chrome (the panel, the workflow view, their popovers, the board's tabs, the plugin's modals and the settings page, the page in Obsidian's mode whatever "Theme" is) in its own light and dark palettes, in the Gummy brand's colors.
  - After: The Gummy Agent Panel shall draw its own chrome (the panel, the workflow view, their popovers, the board's tabs, the plugin's modals and the settings page, the page in Obsidian's mode whatever "Theme" is) in its own light and dark palettes, with Obsidian's accent color.
  - Reason: owner decision 2026-12-17, after testing CHG-027 in his vault.

## REMOVED requirements

None.

## Design and migration impact

DES-003 token contract, DES-001 (fonts), ADR-012 (icon) and ADR-017 return
to their pre-CHG-027 text. No stored setting changes.

## Incorporation

PRD-001 edited on the owner's decision in chat, 2026-12-17.
