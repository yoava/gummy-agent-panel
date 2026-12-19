import test from "node:test";
import assert from "node:assert/strict";

/**
 * The approval contract every AgentClient keeps (ADR-020), as tests to run
 * against one: a decision that resolves after the agent withdrew its request,
 * or after the client closed, sends nothing; one that resolves in time is
 * sent. `open(ending)` starts a client whose agent asks one approval and then
 * ends it as `ending` says: "cancel" (the agent withdraws it), "close" (the
 * client closes), "none" (it stays open), or one of `withdrawals`, the
 * client's own ways an agent withdraws a request (Codex: its turn ending).
 * It returns:
 * - `asked`: resolves once the request reached `onPermissionRequest`;
 * - `ended`: resolves once the ending reached the client;
 * - `decide(decision)`: resolves that request;
 * - `answers()`: how many decisions the client has written to the agent;
 * - `close()`: stops the client.
 */
export function approvalContract(label, open, withdrawals = []) {
	const cases = [
		["cancel", "a decision that resolves after the agent withdrew its request is not sent", 0],
		["close", "a decision that resolves after the client closed is not sent", 0],
		["none", "a decision that resolves in time is sent", 1],
		...withdrawals.map((ending) => [ending, `a decision that resolves after the agent withdrew its request by ${ending} is not sent`, 0]),
	];
	for (const [ending, title, expected] of cases) {
		test(`ADR-020: ${label}: ${title}`, async () => {
			const run = open(ending);
			try {
				await run.asked;
				await run.ended;
				run.decide({ behavior: "allow", updatedInput: {} });
				await new Promise((resolve) => setTimeout(resolve, 50));
				assert.equal(run.answers(), expected);
			} finally {
				await run.close();
			}
		});
	}
}
