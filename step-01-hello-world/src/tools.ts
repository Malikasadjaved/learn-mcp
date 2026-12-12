import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Tool names, descriptions and schemas are prompts for the model: they are
// how it decides which tool to call, so each says plainly what it does and when.

const GreetInput = z.object({
	name: z.string().trim().min(1).max(100).describe("The name of the person to greet, for example 'Amina'"),
});

const GetTimeInput = z.object({
	timezone: z
		.string()
		.max(64)
		.optional()
		.describe("IANA timezone name such as 'Asia/Karachi' or 'Europe/London'. Defaults to UTC."),
});

/** True when the runtime recognises this IANA timezone name. */
function isValidTimeZone(timeZone: string): boolean {
	try {
		new Intl.DateTimeFormat("en-US", { timeZone });
		return true;
	} catch {
		return false;
	}
}

// Called once per request, with a fresh McpServer each time, so nothing here
// may keep request data in module scope.
export function registerTools(server: McpServer): void {
	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Return a friendly greeting for a person by name. Use this only when the user asks to greet or say hello to someone. It does not tell the time.",
			inputSchema: GreetInput,
			outputSchema: z.object({ greeting: z.string() }),
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const output = { greeting: `Hello, ${name}! Welcome to Stockroom.` };
			return { content: [{ type: "text", text: output.greeting }], structuredContent: output };
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time, optionally in a given IANA timezone such as 'Asia/Karachi'. Use this when the user asks what time or date it is, in any city or timezone.",
			inputSchema: GetTimeInput,
			outputSchema: z.object({ timezone: z.string(), iso: z.string(), formatted: z.string() }),
			annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: false },
		},
		async ({ timezone }) => {
			const timeZone = timezone ?? "UTC";
			if (!isValidTimeZone(timeZone)) {
				// A recoverable error the model can read and retry from.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `Unknown timezone '${timeZone}'. Use an IANA name such as 'Asia/Karachi', 'Europe/London' or 'UTC'.`,
						},
					],
				};
			}
			const now = new Date();
			const formatted = new Intl.DateTimeFormat("en-US", {
				timeZone,
				dateStyle: "full",
				timeStyle: "long",
			}).format(now);
			const output = { timezone: timeZone, iso: now.toISOString(), formatted };
			return { content: [{ type: "text", text: `${formatted} (${timeZone})` }], structuredContent: output };
		},
	);
}
