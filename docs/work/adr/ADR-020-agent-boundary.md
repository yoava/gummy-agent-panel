# ADR-020 — Agent boundary for a second CLI

**Status:** proposed

## Context

D-04 (`docs/current/open-decisions.md`) asks where the panel splits so a
second agent, OpenAI Codex (PRD-006), can run beside Claude Code.

- Today one client speaks Claude Code's stdio stream-JSON:
  `src/protocol/client.ts` (754 lines) and `src/session.ts` (1023 lines).
  19 modules import its wire types from `src/protocol/types.ts`
  (`grep -rln protocol/types src`).
- The constitution forbids a network, port, config file or process of the
  plugin's own, and credential handling (`docs/current/constitution.md`).
  Vault tools ride the CLI's own stdio pipe (DES-006 *Transport*).
- Codex offers three local interfaces (codex-cli 0.178.0, its `--help` and
  `codex app-server generate-json-schema`):
  - `codex app-server`: newline-delimited JSON-RPC over stdio, labeled
    "[experimental]" in `codex --help`. Threads (`thread/start`,
    `thread/resume`, `thread/fork`), turns (`turn/start`,
    `turn/interrupt`), streamed items (`item/agentMessage/delta`,
    `item/started`, `item/completed`), usage
    (`thread/tokenUsage/updated`: tokens and context window, no cost).
    Approvals arrive as server requests
    (`item/commandExecution/requestApproval`,
    `item/fileChange/requestApproval`; decisions `accept`,
    `acceptForSession`, `decline`, `cancel`, plus exec-policy and
    network-policy amendments for commands). Approval policy
    `untrusted|on-request|never`, and an experimental `granular` object;
    sandbox
    `read-only|workspace-write|danger-full-access`. Client tools
    (`dynamicTools` on `thread/start`, answered over `item/tool/call`)
    exist only with `experimentalApi: true`. `thread/revert` "does not
    revert local file changes".
  - `codex exec --json`: one run per process, JSONL events
    (`thread.started`, `item.*`, `turn.completed` with usage); its event
    enum has no approval variant (`codex-rs/exec/src/exec_events.rs`).
  - codex-acp: a third-party adapter serving the Agent Client Protocol over
    stdio. Zed's (`@zed-industries/codex-acp`) embeds Codex core; per the
    Codex review it is archived, and its successor
    (`agentclientprotocol/codex-acp`) launches `codex app-server` (not
    checked here).
- No library exists for any of these in TypeScript that passes ADR-007's
  screen without bringing the vendor's SDK; the TypeScript Codex SDK wraps
  `codex exec` (`sdk/typescript/README.md`), so it inherits exec's missing
  approvals.

## Options considered

### Option A: adapter at the client seam, Codex translated into the panel's types (recommended)

- `AgentClient`: the methods session code calls on `ClaudeClient` (start,
  send, interrupt, mode, model, rewind, usage, stop) and its callbacks
  (`client.ts:62-78`). `ClaudeClient` implements it unchanged; a new
  `CodexClient` speaks app-server and translates into the existing
  `StreamMessage` and `PermissionRequest` types. A capability set per agent
  hides what one lacks (file restore, dollar cost, Claude in Chrome).
- Profiles gain `agent: "claude" | "codex"`; absent means `"claude"`.
- Advantages: the shipped Claude path does not change; the 19 modules keep
  their types; the boundary is drawn with both protocols in hand, which
  ADR-012 deferred for.
- Risks: the panel's types stay Claude-shaped, so each Codex item needs a
  mapping, and a feature with no Claude analogue needs a type change.

### Option B: neutral agent event model, both clients translate

- Advantages: the cleanest boundary for a third agent.
- Risks: rewrites the types of 19 shipped modules before Codex runs once;
  the largest regression surface; the model is designed from two samples.

### Option C: Agent Client Protocol for both agents

- Advantages: one protocol; more agents speak ACP.
- Risks: replaces the shipped stream-JSON client; the user installs a
  third-party adapter per agent, a trust hop between the plugin and the
  vendor's CLI; Claude-only features (rewind_files, in-process MCP on the
  pipe) have no ACP form (inferred).

### Option D: keep as is

- Advantages: no risk, no work.
- Risks: no Codex; the owner asked for it (2026-12-17).

### Option E: `codex exec --json` per turn behind Option A's interface

- Advantages: the documented, non-experimental surface; the vendor's SDK
  uses it.
- Risks: no approval request, so no permission card (PRD-006.R6 fails);
  a process per turn; no interrupt of a running turn short of a kill.

## Decision

Option A. Full tier, blind scores, criteria frozen before scoring (weights
in brackets), 1 to 5, 5 best:

| Criterion | A | B | C | D | E |
| --- | --- | --- | --- | --- | --- |
| Regression risk to the Claude path (25) | Claude 5 / Codex 4 | 2 / 2 | 1 / 1 | 5 / 5 | 4 / 4 |
| Fits the constitution, no third-party hop (20) | 5 / 5 | 5 / 5 | 2 / 1 | 5 / 5 | 5 / 4 |
| Codex fidelity: stream, approvals, stop, resume (20) | 4 / 5 | 5 / 5 | 3 / 4 | 1 / 1 | 1 / 2 |
| Effort to a walking skeleton (15) | 5 / 4 | 2 / 2 | 2 / 2 | 5 / 1 | 4 / 5 |
| Long-term fit, a third agent (20) | 3 / 3 | 5 / 5 | 4 / 4 | 1 / 1 | 2 / 2 |
| Weighted, out of 5.00 | **4.40 / 4.20** | 3.80 / 3.80 | 2.35 / 2.35 | 3.40 / 2.80 | 3.20 / 3.35 |

Both voters rank A first (Claude 4.40, Codex 4.20; Codex session
`01a280fc-52cc-7eb1-8854-77ece0b6b9ce`, its scores given blind). They
differ on D's effort (Codex scores "no skeleton" 1) and A's regression risk
(Codex 4: the shared session code changes too).

Why A over each:

- Over B: same Codex fidelity, a fraction of the changed surface: A adds a
  client behind an interface, B retypes 19 modules
  (`grep -rln protocol/types src`). B stays open: once two clients run, a
  neutral model can be extracted from real mappings.
- Over C: no third-party binary between the plugin and the vendor CLI, and
  the shipped client stays.
- Over D: the owner asked for Codex.
- Over E: app-server carries approvals as server requests; exec's event
  enum has none (`exec_events.rs`), and PRD-006.R6 needs them.

Components:

- `AgentClient` (`src/protocol/agent-client.ts`): the session-facing
  contract and the capability set. Nothing else.
- `CodexClient` (`src/protocol/codex-client.ts`): spawn `codex app-server`,
  frame JSON-RPC, translate to the panel's types. It calls only
  `initialize`, `account/read`, `thread/*` (start, resume), `turn/*`
  (start, interrupt) and answers approval requests; every other server
  request gets a JSON-RPC error.
- Profile `agent` field, and a *Sandbox* choice for Codex profiles: a
  settings shape change, device-local like the rest of the profile
  (ADR-009). Bypass sets only the approval policy; the sandbox stays the
  profile's, as Claude Code's *Sandbox* is.

Premortem, impact x probability, inherent then residual:

- Consent mistranslation: a one-time Allow answered as a session-wide or
  policy-amending decision. 5x2=10, then 5x1=5: `CodexClient` sends only
  `accept` or `decline` unless the user chose otherwise, never an
  amendment, and tests cover cancel and stale replies.
- Protocol drift: app-server is labeled experimental and changes under the
  panel. 4x3=12, then 4x2=8. Mitigation: schema snapshot fixtures in tests, a version floor at
`initialize`, a manual check against each new codex-cli minor before a
release names a tested version.

Validation: TASK-151 (walking skeleton) proves AC-1 to AC-10 with
`tests/fake-codex.mjs` and a manual run against the real CLI.

Review date: 2027-06-17, or when a third agent is proposed.

## Consequences

- Easier: adding Codex features one PRD-006 requirement at a time.
- Harder: every Codex item maps into Claude-shaped types; a Codex-only
  concept needs a type change in the panel.
- Locked in: the profile `agent` field and its default.
- Reversible: the interface can later move to a neutral model (Option B)
  without changing the profile field.
- Open: vault tools for Codex need the experimental `dynamicTools`
  (PRD-006.R13); a Codex restore (ADR-006); WSL and Windows launch.
