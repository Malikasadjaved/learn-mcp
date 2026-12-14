Live MCP URL: https://learn-mcp-step-01.malik-asad1x.workers.dev/mcp

# Step 01: Hello World Notes

A minimal remote MCP server on Cloudflare Workers with two tools, `greet` and `get_time`. It has no auth yet. It is stateless: the handler is created once at module level, and a factory builds a fresh `McpServer` for every request.

## Layout

| File | What it does |
| --- | --- |
| `src/index.ts` | Creates the `createMcpHandler` handler once; its factory builds a new `McpServer` and registers the tools for each request |
| `src/tools.ts` | The `greet` and `get_time` tools, with Zod 4 input and output schemas and read-only annotations |
| `cloudflare.config.ts` | Worker name `learn-mcp-step-01` and `compatibilityDate` (today's date in UTC) |
| `test/index.test.ts` | Tool list, greeting, bad-timezone error, and 20 concurrent `greet` calls |
| `vite.config.ts`, `vitest.config.ts` | Cloudflare's Vite plugin and the Workers-runtime test setup |

## Tools

- `greet`: takes a required `name` (1 to 100 characters) and returns a greeting.
- `get_time`: takes an optional IANA `timezone` (defaults to UTC) and returns the current time. An unknown timezone returns a readable tool error, not an exception.

## Run, test and deploy

Run everything from `step-01-hello-world/`.

```text
npm install
npm run dev          # local server at http://localhost:5173/mcp
npm run typecheck    # cf workers types && tsc
npm test             # 4 tests in the Workers runtime
npm run deploy       # cf deploy (needs `npx cf auth login` once)
```

To inspect locally, start `npm run dev`, then in another terminal run
`npx @modelcontextprotocol/inspector --web --transport http --server-url http://localhost:5173/mcp --protocol-era modern`.

## What I checked

- Typecheck and all 4 tests pass.
- MCP Inspector against the local server: `greet` with `Amina`, `get_time` with `Asia/Karachi`, and `get_time` with `Mars/Base` (the error case) all behaved as expected.
- The deployed URL above answers `tools/list` with both tools, and `greet` returns its greeting. A brand-new `workers.dev` subdomain gave TLS errors for about two minutes before the first request succeeded.
- Claude connector ("learning MCP"): passed. Asked Claude to greet "Malik Asad Javed"; it called `greet` and returned "Hello, Malik Asad Javed! Welcome to Stockroom." (see `claude.png`).
- ChatGPT custom MCP server (plugin `learn-mcp-step-01`, no authentication): passed. Asked it to use `greet` for "Malik Asad Javed"; the tool call ran ("Greeted Malik Asad Javed") and the reply said "Welcome to Stockroom!" (see `chatgpt.png`). ChatGPT rephrased the server's greeting text slightly in its own words.

## Screenshots

Required: [`claude.png`](claude.png) shows Claude calling `greet`, and [`chatgpt.png`](chatgpt.png) shows ChatGPT calling it.

Also: the Inspector (local server), then the deployed Worker.

- [Tools list](screenshots/01-inspector-tools-list.jpg)
- [`greet` with Amina](screenshots/02-inspector-greet-result.jpg)
- [`get_time` with Asia/Karachi](screenshots/03-inspector-get-time-karachi.jpg)
- [`get_time` with an invalid timezone](screenshots/04-inspector-invalid-timezone-error.jpg)
- [The Worker in the Cloudflare dashboard](screenshots/05-cloudflare-worker-deployed.jpg)

## Practice questions

Practice: TBD

## Reflection

- What I learned: I learned the difference between an API and MCP and how MCP works, and how to build an MCP server from scratch.
- What was hard and how I got past it: I had some issues working with Cloudflare, and I found how to resolve the subdomain issue on Cloudflare while deploying the MCP server.
- What I will learn next on my own: Step 02, designing good tools, the next step in the bootcamp.
