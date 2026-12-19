# PRD-006 — Codex as a second agent

**Status:** accepted (2026-12-19)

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
  - The ai-agent-panel system shall start `codex app-server` with fixed
    arguments only; a profile's extra CLI arguments do not apply to Codex.
  - The ai-agent-panel system shall store each conversation's agent with it;
    a conversation is only sent through a profile of the same agent.
- **PRD-006.R2** — Missing CLI.
  - IF the Codex profile's CLI is not found, THEN the ai-agent-panel system
    shall show the missing-CLI banner in settings and, on send, the
    missing-CLI notice PRD-001.R39 shows for Claude Code, naming `codex`.
- **PRD-006.R3** — Login stays the user's.
  - IF `account/read` (with `refreshToken: false`) reports no account and
    `requiresOpenaiAuth` true, THEN the ai-agent-panel system shall tell the
    user to run `codex login` in a terminal and send no prompt.
  - WHERE `account/read` reports an account (a ChatGPT sign-in or an API
    key), or that no OpenAI sign-in is needed (another provider in the
    user's Codex config), the ai-agent-panel system shall start the
    conversation.
  - The ai-agent-panel system shall never call a Codex login, logout or
    token method.
- **PRD-006.R4** — Streaming reply.
  - WHEN the user sends a message in a Codex conversation, the
    ai-agent-panel system shall stream the agent's text into the
    conversation as it arrives, and show it once when the completed item
    arrives.
- **PRD-006.R5** — Steps.
  - WHEN Codex runs a command, changes a file or calls an MCP tool, the
    ai-agent-panel system shall show it as an activity step with its
    outcome: done, failed or declined.
- **PRD-006.R6** — Permission cards.
  - The ai-agent-panel system shall route Codex approvals to the user
    (`approvalsReviewer: "user"`) in every mode, Claude Code default
    included, never to Codex's automatic reviewer (constitution, *Consent
    first*); in Bypass nothing asks.
  - WHEN Codex asks to approve a command or a file change that the mode
    does not answer itself (R7), the ai-agent-panel system shall show a
    permission card with Allow and Deny, and Allow for this conversation
    for a command or file change, with the paths from the change's
    correlated `item/started`.
  - WHEN the user chooses Allow, the ai-agent-panel system shall answer
    `accept`; Allow for this conversation, `acceptForSession`; Deny,
    `decline`. The stable API sends no decision list, so the decisions come
    from the request kind: a file change and an ordinary command take
    `accept`, `acceptForSession`, `decline` and `cancel`; a kind Codex
    answers only with `accept` or `cancel` gets Allow and Deny, Deny sending
    `cancel`.
  - The ai-agent-panel system shall never answer with an exec-policy or
    network-policy amendment.
  - WHEN Codex withdraws a request (`serverRequest/resolved`), the turn
    stops, or the process ends, the ai-agent-panel system shall retire its
    card, and a later click sends nothing.
  - IF a card cannot be shown (view closed), THEN the ai-agent-panel system
    shall answer `cancel`, which every request kind takes and which ends the
    turn.
- **PRD-006.R7** — Modes and sandbox.
  - WHERE a Codex profile sets *Sandbox* to `read-only`, `workspace-write`
    or `danger-full-access`, the ai-agent-panel system shall pass that
    sandbox outside Plan mode, and no mode widens it.
  - WHERE a Codex profile keeps *Sandbox* at *Codex default*, the
    ai-agent-panel system shall pass no sandbox outside Plan mode, so the
    user's Codex config decides.
  - The ai-agent-panel system shall set each mode's approval policy and
    reviewer as follows:

    | Mode | Approval policy | Reviewer | The panel answers without a card |
    | --- | --- | --- | --- |
    | Claude Code default | the baseline (Codex default) | `user` | nothing |
    | Ask before acting | `untrusted` | `user` | nothing |
    | Accept edits | `untrusted` | `user` | an initial, non-escalating file change inside the effective writable roots: `accept`; a request without that evidence gets a card |
    | Plan | `on-request`, sandbox `read-only` | `user` | every file change and escalation: `decline` |
    | Auto-approve everything | `on-request` | `user` | a request shown not to escalate and carrying no rule `reason`: `accept`; an escalation or a request Codex's rules flag gets a card |
    | Bypass | `never` | none passed | nothing; Codex never asks |

  - The ai-agent-panel system shall start a thread with no approval policy
    or reviewer and only the profile's sandbox, store the policy and sandbox
    `thread/start` reports with the conversation as its baseline, and reuse
    that stored baseline on resume.
  - WHEN the mode changes, the ai-agent-panel system shall send the new
    mode's sandbox, approval policy and reviewer on the next turn, and every
    turn after Plan the profile's sandbox. Claude Code default takes the
    baseline policy; the baseline sandbox is replayed only once a test
    shows it round-trips, so until then Plan is not offered on a profile
    whose *Sandbox* is *Codex default*.
  - IF Codex refuses a requested policy, sandbox or reviewer, THEN the
    ai-agent-panel system shall end the turn with the refusal shown and send
    no prompt.
  - WHILE in Bypass mode, which the user picked for that conversation behind
    the same consent as Claude Code's Bypass, the ai-agent-panel system shall
    leave what Codex can reach to the profile's sandbox.
- **PRD-006.R8** — Stop.
  - WHEN the user presses Stop during a Codex turn, the ai-agent-panel
    system shall send `turn/interrupt` (once the turn id is known) and show
    the turn as stopped when `turn/completed` reports `interrupted`.
- **PRD-006.R9** — History and resume.
  - WHEN a stored Codex conversation reopens and the user sends a message,
    the ai-agent-panel system shall resume the same Codex thread.
  - The ai-agent-panel system shall resume only a thread id the
    conversation stored from a Codex profile; a foreign or wrong-agent id is
    refused.
  - IF Codex no longer has that thread, THEN the ai-agent-panel system shall
    say so, keep the unsent message, and offer a new conversation.
  - IF the conversation's profile is gone or runs another agent, THEN the
    ai-agent-panel system shall keep the conversation readable and ask for a
    Codex profile before sending.
- **PRD-006.R10** — Agent label.
  - The ai-agent-panel system shall show which agent runs each conversation,
    in the status line and in the conversation list.
- **PRD-006.R11** — Features an agent lacks.
  - WHILE a conversation runs on Codex, the ai-agent-panel system shall hide
    each feature Codex does not support, or disable it with a reason, and
    refuse its action: file restore, Branch, `/clear` and Undo, dollar cost,
    Claude in Chrome, Claude Code's status and control commands, and the
    plan-usage segment.
- **PRD-006.R12** — Usage.
  - WHEN Codex reports token usage, the ai-agent-panel system shall show the
    conversation's token totals and context-window fill, without a cost.
- **PRD-006.R13** — No vault tools in 1.1.0.
  - The ai-agent-panel system shall send Codex no `dynamicTools` and never
    set `experimentalApi`.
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

- OpenAI's app-server documentation says third-party sign-in has "never
  been permitted for commercial or hosted services". The plugin is free,
  local and unofficial; `docs/current/LEGAL.md` gains a paragraph on it and
  the Codex profile's settings show a notice (owner accepted shipping it,
  2026-10-17).
- Codex sends what it reads to the provider its config names, OpenAI by
  default. The README's external-CLI disclosure says so for Codex profiles
  before this ships.
- The plugin stores the Codex thread id with the conversation, as it stores
  Claude Code's session id. It calls `account/read` at start; nothing from
  it is stored or shown beyond whether the conversation can start.
- The app-server offers file, command, config and account methods
  (`fs/*`, `command/exec`, `config/*`, `account/*`). The plugin calls
  none of them except `account/read`.
- `--dangerously-bypass-approvals-and-sandbox` is never passed: Bypass sets
  only the approval policy, and the sandbox comes from the profile (R7).
  Bypass in a `danger-full-access` profile has the same effect as that
  flag; the `docs/current/SECURITY.md` row says so.
- `docs/current/SECURITY.md` gains the Codex capability rows: consent per
  request Codex sends, which the mode's policy decides (R7's table; under
  `on-request` in-sandbox work runs without one), sandbox per profile, what *Codex default* inherits, the
  vault as working directory but not a bound (Codex may read outside it, and
  writable roots come from its config), and Plan's read-only sandbox, which
  an exec-policy allow rule in the user's Codex config can bypass.

## Failure and recovery

- The app-server exits mid-turn: the turn ends with the exit shown, as a
  Claude Code exit does; the next send starts a new process and resumes the
  thread (R9).
- A JSON-RPC error answer ends the request it answers and shows its message.
- Unknown notifications and items are ignored; an unknown server request is
  answered with a JSON-RPC error, so nothing waits on it.
- An approval request the panel cannot show (view closed) is declined.
- `codex app-server` is labeled experimental, and `untrusted` survives only
  in the protocol, not Codex's config; a version floor, read from
  `initialize`'s `userAgent`, blocks start below the tested version with an
  update notice.

## Verification

| Requirement | Evidence | Owner |
| --- | --- | --- |
| R1, R3, R4, R6 (Allow, Deny, retire, decline), R7 (Ask), R8 | `tests/codex-client.test.mjs` against `tests/fake-codex.mjs`; manual run against codex-cli | TASK-151 |
| R6 Allow for this conversation; R7 other modes, mode changes, refusals | fake scenarios per mode and transition | later 1.1.0 task |
| R9 same-thread resume after reopen and after exit, missing thread keeps the draft, foreign id refused | fake scenarios | later 1.1.0 task |
| R2, R5, R10, R11, R12 | tests named with the ID; manual run for the Obsidian UI | later 1.1.0 tasks |
| R13 | test: no `dynamicTools`, no `experimentalApi` on the wire | TASK-151 |
| R14 | the existing suite unchanged; the changed Claude paths' tests named | TASK-151 |
| Failure and recovery | fake scenarios: RPC error, version below the floor, exit mid-turn (TASK-151 AC-8) | TASK-151 |

## Open questions

- Release target: 1.1.0 (owner, 2026-12-17).
- Vault tools for Codex: deferred until `dynamicTools` leaves the
  experimental schema (owner, 2026-12-17).
- R7 Bypass: never ask, behind Claude Code's Bypass consent; the sandbox is
  the profile's setting, as for Claude Code (owner, 2026-12-17).
- Multi-agent decisions D3, D5, D9, D10 and D12 (settings sub-pages,
  per-agent defaults, "agent" instead of "profile" in the UI, the agent's
  name in strings, one flat agent dropdown;
  [record](../../records/research/multi-agent-decisions-2026-10-17.md)):
  which ship in 1.1.0 and which wait for the ACP release.
- Version floor value: the lowest codex-cli the skeleton passes against
  (tested so far: 0.178.0).
