import type {
	ContentBlock,
	ContextUsage,
	PermissionMode,
	PermissionRequest,
	PermissionResult,
	RewindFilesResult,
	RewindResult,
	StreamMessage,
} from "./types";

/** The agent CLI a profile and a conversation run on (ADR-020); absent in storage means `"claude"`. */
export type AgentId = "claude" | "codex";

/** A profile's agent as read: a known one, or `"unknown"` for a stored value this version does not know, which no client starts and which offers nothing. */
export type AgentKind = AgentId | "unknown";

/**
 * Operations only some agents offer (ADR-020). Every operation is checked at
 * the action; `clear` also at its control. Hiding the other controls lands
 * with Codex (TASK-151 S2, AC-12).
 */
export type AgentCapability = "branch" | "rewindFiles" | "clear" | "control" | "planUsage" | "contextUsage" | "stopTask";

/** The agent reported its session (Claude Code: `system/init`). */
export interface AgentReady {
	sessionId?: string;
	model?: string;
	permissionMode?: string;
	/** The slash command names the agent offers. */
	commands?: string[];
}

/** How a turn ended (Claude Code: `result`). */
export interface TurnOutcome {
	/** The session the turn ran in, when it named one. */
	sessionId: string | null;
	/** The turns the agent counts for this outcome; Claude Code answers a `/clear` with 0. */
	numTurns?: number;
	/** The turn failed; `error` is the agent's text for it, when it gave one. */
	failed: boolean;
	/** The turn ended short of success, failed or not (Claude Code: a `result` subtype other than `success`); absent otherwise. */
	unfinished?: true;
	error?: string;
	durationMs?: number;
	/** The session's running cost total in USD. */
	costUsd?: number;
	/** The turn's token counts, named as Claude Code's `usage` names them. */
	usage?: Record<string, unknown>;
}

/**
 * What a transcript message means for the session, read by the client from
 * its own wire format: readiness, a mode report, a turn's end, turn activity
 * that re-arms busy, or the context reset a `/clear` starts. Nothing outside
 * the client reads these from the raw message.
 */
export type AgentSignal =
	| { kind: "ready"; ready: AgentReady }
	| { kind: "status"; permissionMode?: string }
	| { kind: "turnEnd"; outcome: TurnOutcome }
	| { kind: "activity" }
	| { kind: "reset" };

/** The user's answer to one approval request; the client sends it on the connection that asked. */
export type ApprovalDecision = PermissionResult;

/** How the agent process ended. */
export interface AgentExit {
	code: number | null;
	error?: string;
	stderrTail: string;
}

export interface AgentClientCallbacks {
	/**
	 * A transcript message, with what it means for the session (null:
	 * nothing). A signal with no transcript message (`msg` null), such as
	 * readiness the agent reports outside the transcript, is never null itself.
	 */
	onStreamMessage(msg: StreamMessage | null, signal: AgentSignal | null): void;
	/**
	 * Resolve with the user's decision; rejections are reported to the agent as
	 * errors. The client sends nothing for a decision that resolves after the
	 * agent withdrew the request or after the client closed: a late allow could
	 * otherwise run a tool nobody waits for. What withdraws a request is the
	 * agent's protocol (Claude Code: `control_cancel_request`; Codex:
	 * `serverRequest/resolved`, its turn ending or Stop, PRD-006 R6), never a
	 * client's guess.
	 */
	onPermissionRequest(req: PermissionRequest): Promise<ApprovalDecision>;
	/** The agent withdrew a pending approval request (e.g. after an interrupt). */
	onPermissionCancelled(requestId: string): void;
	/** One JSON-RPC message for an in-process MCP server; resolve with its reply, or null for a notification. */
	onMcpMessage?(serverName: string, message: unknown): Promise<unknown>;
	/** The handshake's reply (Claude Code: command list and models); not called when it fails. */
	onInitInfo?(info: Record<string, unknown>): void;
	onClose(info: AgentExit): void;
}

/** The optional operations, each guarded by the capability named beside it. */
export interface AgentOperations {
	/** `branch`: truncate the conversation back to a user message. */
	rewindConversation(userMessageUuid: string, lastSeen: string | null): Promise<RewindResult>;
	/** `rewindFiles`: return tracked files to a user message, or preview it. */
	rewindFiles(userMessageId: string, dryRun: boolean): Promise<RewindFilesResult>;
	/** `control`: a control request behind the panel's own slash commands. */
	controlRequest(request: { subtype: string; [key: string]: unknown }, timeoutMs?: number): Promise<unknown>;
	/** `stopTask`: cancel one background task. */
	stopTask(taskId: string): Promise<void>;
	/** `planUsage`: the account's plan usage. */
	getPlanUsage(): Promise<Record<string, unknown> | null>;
	/** `contextUsage`: context-window occupancy. */
	getContextUsage(strict?: boolean): Promise<ContextUsage | null>;
}

/**
 * One agent process as the session drives it (ADR-020). An operation of
 * {@link AgentOperations} is present only when `capabilities` names its
 * guard; `clear` guards writing `/clear` as a turn.
 */
export interface AgentClient extends Partial<AgentOperations> {
	readonly agent: AgentId;
	readonly capabilities: ReadonlySet<AgentCapability>;
	readonly running: boolean;
	start(): void;
	/** Send one user turn. */
	sendUserMessage(content: string | ContentBlock[], sessionId?: string): void;
	interrupt(): Promise<void>;
	setPermissionMode(mode: PermissionMode): Promise<void>;
	setModel(model: string | undefined): Promise<void>;
	/** End the process; resolves once it closed or was killed. Safe to call repeatedly. */
	stop(): Promise<void>;
}
