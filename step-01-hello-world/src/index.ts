import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { registerTools } from "./tools.ts";

// The handler is created once, when the Worker starts. It holds no request data.
// For every request it calls this factory, which builds a brand-new McpServer,
// so concurrent requests never share a server or any state (book lesson 17.4).
const handler = createMcpHandler(() => {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });
	registerTools(server);
	return server;
});

export default {
	fetch: handler,
} satisfies ExportedHandler;
