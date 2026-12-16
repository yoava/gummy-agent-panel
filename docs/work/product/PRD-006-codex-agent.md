# PRD-006 — Codex as a second agent

**Status:** draft

## Problem

The panel drives only Claude Code. Users who pay for ChatGPT and use the
Codex CLI cannot use the panel. Every competitor in `docs/current/COMPARISON.md`
that reaches Codex does it over `codex app-server` or codex-acp. The plan
lists Codex as the next agent (`docs/current/plan.md`, D-04 in
`docs/current/open-decisions.md`).

## Users and jobs

- A Codex user works on notes and code in a vault from the panel, with the
  same consent cards, stop, history and resume a Claude user gets.
- A user with both CLIs picks the agent per conversation through a CLI
  profile.

## Requirements

- **PRD-006.R1** — Agent per profile.
  - WHERE a CLI profile names Codex as its agent, the ai-agent-panel system
    shall start that profile's conversations as `codex app-server` over
    stdio, with the vault root as working directory.
  - The ai-agent-panel system shall treat a profile with no agent recorded as
    a Claude Code profile.
- **PRD-006.R2** — Missing CLI.
  - IF the Codex profile's CLI is not found, THEN the ai-agent-panel system
    shall show the missing-CLI notice PRD-001.R39 shows for Claude Code.
- **PRD-006.R3** — Login stays the user's.
  - IF Codex reports no signed-in account at start, THEN the ai-agent-panel
    system shall tell the user to run `codex login` in a terminal and send
    no prompt.
  - The ai-agent-panel system shall never call a Codex login, logout or
    token method.
- **PRD-006.R4** — Streaming reply.
  - WHEN the user sends a message in a Codex conversation, the
    ai-agent-panel system shall stream the agent's text into the
    conversation as it arrives.
- **PRD-006.R5** — Steps.
  - WHEN Codex runs a command, changes a file or calls a tool, the
    ai-agent-panel system shall show it as an activity step with its
    outcome.
- **PRD-006.R6** — Permission cards.
  - WHEN Codex asks to approve a command or a file change, the
    ai-agent-panel system shall show a permission card with Allow and Deny.
  - WHEN the user chooses Allow, the ai-agent-panel system shall answer
    `accept`; WHEN Deny, `decline`.
  - The ai-agent-panel system shall answer `acceptForSession` only on the
    user's explicit choice to allow for the conversation.
  - The ai-agent-panel system shall never answer with an exec-policy or
    network-policy amendment.
- **PRD-006.R7** — Modes and sandbox.
  - WHERE a Codex profile sets *Sandbox* to `read-only`, `workspace-write`
    or `danger-full-access`, the ai-agent-panel system shall pass that
    sandbox on every turn outside Plan mode, and no mode widens it.
  - WHERE a Codex profile keeps *Sandbox* at *Codex default*, the
    ai-agent-panel system shall pass no sandbox, so the user's Codex config
    decides.
  - WHILE a Codex conversation is in Ask before acting, Accept edits or
    Plan mode, the ai-agent-panel system shall use the `on-request`
    approval policy.
  - WHILE in Accept edits mode, the ai-agent-panel system shall answer a
    file-change approval with `accept` without a card.
  - WHILE in Bypass mode, which the user picked for that conversation behind
    the same consent as Claude Code's Bypass, the ai-agent-panel system
    shall use the `never` approval policy, so Codex never asks; what Codex
    can reach stays the profile's sandbox.
  - WHILE in Plan mode, the ai-agent-panel system shall run turns with the
    `read-only` sandbox, whatever the profile sets.
- **PRD-006.R8** — Stop.
  - WHEN the user presses Stop during a Codex turn, the ai-agent-panel
    system shall interrupt the turn and show it as stopped.
- **PRD-006.R9** — History and resume.
  - WHEN a stored Codex conversation reopens and the user sends a message,
    the ai-agent-panel system shall resume the same Codex thread.
  - IF Codex no longer has that thread, THEN the ai-agent-panel system shall
    say so and offer a new conversation.
- **PRD-006.R10** — Agent label.
  - The ai-agent-panel system shall show which agent runs each conversation,
    in the status line and in the conversation list.
- **PRD-006.R11** — Features an agent lacks.
  - WHILE a conversation runs on Codex, the ai-agent-panel system shall hide
    each feature Codex does not support (file restore, dollar cost, Claude
    in Chrome) or disable it with a reason.
- **PRD-006.R12** — Usage.
  - WHEN Codex reports token usage, the ai-agent-panel system shall show the
    conversation's token totals and context-window fill, without a cost.
- **PRD-006.R13** — Vault tools.
  - WHERE vault tools are on and the Codex CLI accepts client tools, the
    ai-agent-panel system shall offer the vault tools to Codex over the same
    stdio pipe.
  - The ai-agent-panel system shall never offer vault tools to Codex through
    a config file, a port or a separate process.
- **PRD-006.R14** — Claude unchanged.
  - The ai-agent-panel system shall keep every PRD-001 to PRD-005 behavior
    for Claude Code profiles.

## Non-goals

- Codex Cloud, remote app-servers and `--remote`: they leave the user's
  machine and the panel's process model.
- API-key login or any sign-in inside the plugin: the constitution forbids
  credential handling.
- codex-acp or another third-party adapter: an extra binary and trust hop
  (ADR-020).
- Codex plugins, marketplaces, skills management, realtime audio, Windows
  sandbox setup: outside a chat panel's job.
- Switching agent inside one conversation: a thread belongs to one CLI.
- Restoring files after a Codex turn: Codex's `thread/revert` changes
  history only; a restore of its own is later work (ADR-006).

## Security and privacy

- Codex sends what it reads to OpenAI. The README's external-CLI disclosure
  names OpenAI for Codex profiles before this ships.
- The plugin stores the Codex thread id with the conversation, as it stores
  Claude Code's session id; nothing from `account/read` is stored or shown
  beyond signed in or not.
- The app-server offers file, command and config methods (`fs/*`,
  `command/exec`, `config/*`, `account/*`). The plugin calls none of them.
- `--dangerously-bypass-approvals-and-sandbox` is never passed: Bypass sets
  only the approval policy, and the sandbox comes from the profile (R7).
  Bypass in a `danger-full-access` profile has the same effect as that
  flag; the `docs/current/SECURITY.md` row says so.
- `docs/current/SECURITY.md` gains the Codex capability rows: consent per
  approval request, sandbox per profile, no experimental API unless R13 ships.

## Failure and recovery

- The app-server exits mid-turn: the turn ends with the exit shown, as a
  Claude Code exit does; the next send starts a new process and resumes the
  thread.
- A JSON-RPC error answer ends the request it answers and shows its message.
- Unknown notifications and items are ignored; an unknown server request is
  answered with a JSON-RPC error, so nothing waits on it.
- An approval request the panel cannot show (view closed) is declined.
- `codex app-server` is labeled experimental; a version floor, checked at
  `initialize`, blocks start below the tested version with an update notice.

## Open questions

- Release target: 1.1.0 (owner, 2026-12-17).
- R13 vault tools: deferred until `dynamicTools` leaves the experimental
  schema (owner, 2026-12-17).
- R7 Bypass: never ask, behind Claude Code's Bypass consent; the sandbox is
  the profile's setting, as for Claude Code (owner, 2026-12-17).
- Version floor value: the lowest codex-cli the skeleton passes against
  (tested so far: 0.178.0).
