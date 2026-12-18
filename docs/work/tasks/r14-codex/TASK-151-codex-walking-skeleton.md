---
status: planned
release: r14-codex
number: 151
size: L
prd: PRD-006.R1, PRD-006.R3, PRD-006.R4, PRD-006.R6, PRD-006.R7, PRD-006.R8, PRD-006.R13, PRD-006.R14
---

# TASK-151 — Codex walking skeleton

## Spec

The thinnest end-to-end Codex path, on ADR-020's boundary, from an Obsidian
tab: select a Codex profile, stream a reply, answer one command approval,
Stop an active turn. Ask before acting is the only Codex mode offered.
Gated on PRD-006 and ADR-020 being accepted.

- AC-1: Every module outside `src/protocol/` that drives a session calls an
  `AgentClient` interface whose readiness, turn outcome and approval
  decisions are typed; `ClaudeClient` implements it with no behavior change
  (all existing tests pass unchanged; the changed Claude paths' tests are
  named in the run log).
- AC-2: A CLI profile stores `agent`, `"claude"` or `"codex"`; a stored
  profile without it loads as `"claude"`; a conversation stores its agent
  (PRD-006.R1).
- AC-3: A Codex profile spawns `codex app-server` with fixed arguments,
  `shell: false` and the vault root as cwd (process and thread), then sends
  `initialize`, `initialized`, `account/read` with `refreshToken: false`,
  `thread/start` and `turn/start`; after that only `turn/start` and
  `turn/interrupt` (PRD-006.R1).
- AC-4: No account and `requiresOpenaiAuth` true: a notice to run
  `codex login`, no `thread/start`; a ChatGPT or API-key account, or
  `requiresOpenaiAuth` false, starts (PRD-006.R3).
- AC-5: `item/agentMessage/delta` text shows before the item completes and
  once after; `turn/completed` ends the turn (PRD-006.R4).
- AC-6: Ask before acting sends `approvalPolicy: "untrusted"` and
  `approvalsReviewer: "user"`; a refusal ends the turn with it shown. A
  `thread/start` carries no policy or reviewer and its reported baseline is
  stored. A command approval, with no decision list as on the stable API,
  shows a card; Allow answers `accept`, Deny `decline` (`cancel` for a kind
  that takes only accept or cancel), never an amendment;
  `serverRequest/resolved`, Stop and exit retire the card and a later click
  sends nothing; a file-change approval shows a card with the paths from
  its `item/started`; with no card shown a request gets `cancel`
  (PRD-006.R6, R7).
- AC-7: Stop sends `turn/interrupt`, or, before the turn id is known, once
  it is; the turn shows as stopped on `turn/completed` with `interrupted`;
  a completion racing Stop shows once (PRD-006.R8).
- AC-8: An unknown server request gets a JSON-RPC error answer; unknown
  notifications are ignored; an RPC error ends its request with the message
  shown; a version below the floor blocks start with an update notice; an
  exit mid-turn ends the turn with the exit shown and retires open cards.
- AC-9: `tests/fake-codex.mjs` stands in for `codex app-server` with
  scenarios for AC-3 to AC-8, AC-11 and AC-12; the tests are named with
  the PRD-006 IDs.
- AC-10: Manual run against the real codex-cli in a fixture vault from an
  Obsidian tab, recorded in `docs/records/verification/`: the CLI version,
  a visible delta, one approval round trip, an `interrupted` turn.
- AC-11: A Codex profile's *Sandbox* is passed on `thread/start`; *Codex
  default* passes none; no `dynamicTools` and no `experimentalApi` are
  sent (PRD-006.R7, R13).
- AC-12: Until resume lands, a Codex conversation whose process exited or
  that was reopened starts a new thread on the next send, with a notice
  that its earlier context is not carried over; Claude-only controls are
  hidden and their actions refused in a Codex tab (PRD-006.R11 for those
  controls).

## Scope

Expected files:

- `src/protocol/agent-client.ts` (new): the `AgentClient` interface and
  capability set; `src/protocol/client.ts` implements it.
- `src/protocol/codex-client.ts`, `src/protocol/codex-types.ts` (new):
  spawn, newline-delimited JSON-RPC framing, the translation into the
  panel's event and permission types.
- `src/session.ts`, `src/tab/session-link.ts`, `src/cli.ts`,
  `src/cli-args.ts`, `src/settings-core.ts`, `src/history.ts`: pick the
  client and CLI by profile agent; the agent and Codex sandbox fields and
  their migration; the conversation's agent.
- `src/settings.ts`: an Agent dropdown per profile, and a Sandbox dropdown
  for Codex profiles.
- `tests/fake-codex.mjs`, `tests/codex-client.test.mjs`,
  `tests/agent-client.test.mjs`; `package.json` `pretest` entries.
- `docs/current/design/DES-002-cli-client-and-session-lifecycle.md`
  (Codex launch and wire format), `DES-001` file map, `docs/current/SECURITY.md`
  (Codex rows), `README.md` (OpenAI disclosure, Codex marked preview),
  `RELEASE_NOTES.md`.

Negative scope: resume (R9), R7 modes other than Ask before acting (the
profile sandbox is in scope), activity steps beyond what a command approval
needs (R5), usage (R12), the agent label (R10) beyond the status line, the
missing-CLI banner (R2), Windows and WSL launch, codex-acp, any `fs/*`,
`command/exec`, `config/*` or `account/login*` call, the experimental API.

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
| S2 | Codex client, fake, settings dropdown, docs (AC-3 to AC-12) | planned |

## Run log

## Independent review

Pending

## Outcome

Pending
