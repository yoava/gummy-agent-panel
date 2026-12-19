# Multi-agent design decisions, 2026-10-17

The owner's answers to thirteen design questions for running agents other
than Claude Code, all decided as recommended after a Codex review of the
design. The research behind them (protocols, capability matrix, competitor
UX, repo touch points) stays in the owner's archived notes. Nothing here
governs; [PRD-006](../../current/product/PRD-006-codex-agent.md) and
[ADR-020](../../current/adr/ADR-020-agent-boundary.md) carry what 1.1.0 adopts.

## Decisions

- D1 Boundary: one adapter per protocol behind a shared session core. Not
  ACP-only (loses in-process vault tools, adds a third-party bridge), not one
  session per agent (duplicates turn, undo and held-send logic).
- D2 Vault tools for ACP agents: none until an agent ships a tested
  MCP-over-ACP revision; no helper-process shim (it would need a constitution
  change for a local endpoint). Revisit after 1.2.0.
- D3 Settings on Obsidian 1.8.7 to 1.12: keep ADR-019's dual rendering, with
  an in-tab sub-page built from the same row definitions.
- D4 A conversation is bound to its agent after the first message; profiles
  of the same agent still switch as today, other agents start a new
  conversation.
- D5 Per-agent defaults replace the global permission mode, vault tools,
  bash and instructions settings; migration copies the globals into each
  Claude Code profile.
- D6 The default agent is device-local, falling back to the first ready one.
- D7 Releases: see *Roadmap*.
- D8 Codex terms: OpenAI's app-server documentation says third-party
  sign-in has "never been permitted for commercial or hosted services". The
  plugin is free, local and unofficial; ship with a LEGAL.md paragraph and a
  notice where Codex is set up. The owner accepts shipping it.
- D9 Vocabulary: the UI says "agent"; "profile" and "provider" are not shown;
  a second Claude Code entry is another agent row with its own name.
- D10 Strings: the running agent's name replaces "Claude" where the text
  means the agent in this conversation; "Claude Code" stays where it names
  that CLI.
- D11 Sign-in: the plugin may start the agent's own sign-in flow and show
  its state; it never receives, stores or forwards a credential and offers no
  API-key field.
- D12 One flat agent dropdown in the chat, sorted by agent then name.
- D13 Antigravity: API key by default; Google-account sign-in only behind a
  warning quoting Google's terms and an explicit opt-in.

Later owner decisions narrow these: vault tools for Codex are deferred until
`dynamicTools` leaves the experimental schema (2026-12-17), so 1.1.0 ships
Codex without them.

## Roadmap

| Release | Adds | Support level |
| --- | --- | --- |
| 1.1.0 | Codex | native adapter (`codex app-server`) |
| 1.2.0 | ACP adapter, a custom ACP agent, rows for GitHub Copilot CLI, OpenCode and Antigravity | catalog ACP |
| 1.3.0 | Cursor, Mistral Vibe, Kiro CLI; Pi on request | catalog ACP; Pi native |
| on request | Gemini CLI and the rest of the ACP registry | catalog ACP, by the admission rule |
| not planned | Aider, Crush, Warp; ACP wrappers around agents driven natively | none |

Support levels: *native* is an own adapter, tested, in the catalog;
*catalog ACP* is the generic ACP adapter plus a row (launch command, modes,
models, quirks) re-tested before each release; *custom ACP* is a command the
user types, capability-gated and untested.

A catalog row is admitted when the vendor documents a stdio ACP entry; a
conformance script (initialize, new session, one streamed prompt, cancel,
one permission answered and one cancelled, load if advertised) passes
against the installed CLI, with its transcript in `docs/records/verification/`;
the row records version, date, modes, model discovery and Windows status; and
the name is used nominatively, no logo, under terms that allow third-party
clients. A row that later fails is marked untested since that version.
