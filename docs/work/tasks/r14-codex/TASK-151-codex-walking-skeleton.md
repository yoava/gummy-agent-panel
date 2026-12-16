---
status: planned
release: r14-codex
number: 151
size: L
prd: PRD-006.R1, PRD-006.R3, PRD-006.R4, PRD-006.R6, PRD-006.R7, PRD-006.R8, PRD-006.R14
---

# TASK-151 — Codex walking skeleton

## Spec

The thinnest end-to-end Codex path, on ADR-020's boundary: a Codex profile
starts `codex app-server`, a message streams a reply, a command approval
shows a card, Stop interrupts. Gated on PRD-006 and ADR-020 being accepted.

- AC-1: Every module outside `src/protocol/` that drives a session calls an
  `AgentClient` interface; `ClaudeClient` implements it with no behavior
  change (all existing tests pass unchanged).
- AC-2: A CLI profile stores `agent`, `"claude"` or `"codex"`; a stored
  profile without it loads as `"claude"` (PRD-006.R1).
- AC-3: A Codex profile spawns `codex app-server` with `shell: false`, array
  args and the vault root as cwd, then sends `initialize`, `account/read`,
  `thread/start` and `turn/start` (PRD-006.R1).
- AC-4: No signed-in account: a notice to run `codex login`, no
  `thread/start` (PRD-006.R3).
- AC-5: `item/agentMessage/delta` streams into the conversation;
  `turn/completed` ends the turn (PRD-006.R4).
- AC-6: `item/commandExecution/requestApproval` and
  `item/fileChange/requestApproval` show a permission card; Allow answers
  `accept`, Deny `decline`, never a session-wide or policy-amending
  decision; a cancel or a stale reply resolves the card (PRD-006.R6).
- AC-7: Stop sends `turn/interrupt` and the turn shows as stopped
  (PRD-006.R8).
- AC-8: An unknown server request gets a JSON-RPC error answer; unknown
  notifications are ignored.
- AC-9: `tests/fake-codex.mjs` stands in for `codex app-server` with
  scenarios for AC-3 to AC-8 and AC-11; the tests are named with the PRD-006 IDs.
- AC-10: Manual run against the real codex-cli in a fixture vault, recorded
  in `docs/records/verification/`.
- AC-11: A Codex profile's *Sandbox* is passed on `thread/start` and each
  `turn/start`; *Codex default* passes none (PRD-006.R7).

## Scope

Expected files:

- `src/protocol/agent-client.ts` (new): the `AgentClient` interface and
  capability set; `src/protocol/client.ts` implements it.
- `src/protocol/codex-client.ts`, `src/protocol/codex-types.ts` (new):
  spawn, newline-delimited JSON-RPC framing, the translation into the
  panel's event and permission types.
- `src/session.ts`, `src/cli-args.ts`, `src/settings-core.ts`: pick the
  client by profile agent; the agent and Codex sandbox fields and their
  migration; Default mode passes the profile's sandbox (R7).
- `src/settings.ts`: an Agent dropdown per profile, and a Sandbox dropdown
  for Codex profiles.
- `tests/fake-codex.mjs`, `tests/codex-client.test.mjs`,
  `tests/agent-client.test.mjs`; `package.json` `pretest` entries.
- `docs/current/design/DES-002-cli-client-and-session-lifecycle.md`
  (Codex launch and wire format), `DES-001` file map, `docs/current/SECURITY.md`
  (Codex rows), `README.md` (OpenAI disclosure, Codex marked preview),
  `RELEASE_NOTES.md`.

Negative scope: resume (R9), R7 modes other than Ask before acting (the
profile sandbox is in scope), usage (R12), vault
tools (R13), the agent label (R10) beyond the status line, Windows and WSL
launch, codex-acp, any `fs/*`, `command/exec`, `config/*` or `account/login*`
call, the experimental API.

## Plan

- Evidence first: schema snapshot from `codex app-server
  generate-json-schema` (codex-cli 0.178.0) checked into `tests/fixtures/`
  as the source of the fake's messages, then failing tests per AC.
- Slice S1 is a pure refactor (`refactor` commit); S2 adds Codex (`feat`).
- Reuse: the NDJSON line splitter and spawn helpers in `client.ts`
  (extract, do not copy); the permission-card flow (`src/tab/permission-flow.ts`)
  via `PermissionRequest`.
- No new dependency: JSON-RPC over lines is a few dozen lines; ADR-007's
  screen is not needed.
- Verify: `make verify` once per final tree; the manual run of AC-10.
- Risks: app-server is labeled experimental (pin the tested version, version
  floor at `initialize`); the Claude-shaped event types leak into the Codex
  translation (ADR-020 consequences).

## Slices

No tracker is bound; slices land as separate commits trailed `Task: 151`.

| Key | Scope | Status |
| --- | --- | --- |
| S1 | `AgentClient` extraction, profile `agent` field (AC-1, AC-2) | planned |
| S2 | Codex client, fake, settings dropdown, docs (AC-3 to AC-11) | planned |

## Run log

## Independent review

Pending

## Outcome

Pending
