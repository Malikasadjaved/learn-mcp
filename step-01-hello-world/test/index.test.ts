import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";

// Sends one JSON-RPC request to /mcp and returns the parsed reply.
// The server answers as a server-sent event, so read the "data:" line.
async function rpc(id: number, method: string, params: unknown): Promise<any> {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
		body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
	});
	expect(response.status).toBe(200);
	const text = await response.text();
	const data = text.split("\n").find((line) => line.startsWith("data:"));
	return JSON.parse(data ? data.slice(5) : text);
}

it("lists greet and get_time", async () => {
	const reply = await rpc(1, "tools/list", {});
	expect(reply.result.tools.map((t: { name: string }) => t.name).sort()).toEqual(["get_time", "greet"]);
});

it("greets by name", async () => {
	const reply = await rpc(2, "tools/call", { name: "greet", arguments: { name: "Amina" } });
	expect(reply.result.structuredContent.greeting).toContain("Amina");
});

// Proves the server keeps no state between requests: 20 calls in flight at once,
// each with its own name, must each get back its own greeting and its own id.
it("answers 20 concurrent greet calls without mixing them up", async () => {
	const names = Array.from({ length: 20 }, (_, i) => `Person-${i}`);
	const replies = await Promise.all(
		names.map((name, i) => rpc(100 + i, "tools/call", { name: "greet", arguments: { name } })),
	);
	replies.forEach((reply, i) => {
		expect(reply.id).toBe(100 + i);
		expect(reply.result.structuredContent.greeting).toContain(names[i]);
		// No other caller's name may leak into this reply.
		names.filter((_, j) => j !== i).forEach((other) => {
			expect(reply.result.structuredContent.greeting).not.toContain(`${other}!`);
		});
	});
});

it("returns a recoverable error for an unknown timezone", async () => {
	const reply = await rpc(3, "tools/call", { name: "get_time", arguments: { timezone: "Mars/Base" } });
	expect(reply.result.isError).toBe(true);
});
