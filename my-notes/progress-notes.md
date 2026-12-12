# My bootcamp progress notes

Notes on what I have done in the CCDV-F Bootcamp Part I, step by step, written on 2026-12-12. Each step also has its own `NOTES.md` in its folder, which is what gets submitted. This file is the running diary across steps.

Fork: https://github.com/Malikasadjaved/learn-mcp (cloned to `D:\mcp learning\learn-mcp`)

## Where I am

| Step | Topic | Status |
| --- | --- | --- |
| 00 | Readiness check | Committed, tagged `step-00-done` and pushed. Some rows in its `NOTES.md` still say TBD |
| 01 | Hello world: a remote MCP server on Cloudflare | Built, tested, deployed. Claude and ChatGPT not tested yet. Not committed |
| 02 to 24 | Not started | See [study-guide.md](study-guide.md) |

---

## Step 00: Are you ready?

**What it is.** A self-check of seven skills (Git and GitHub, the terminal, reading TypeScript, HTTP and JSON, SQL basics, secrets, working with Claude in a project), with a short test for each. It is not graded.

**What I did**
- Forked `panaversity/learn-mcp` (the fork already existed on my account) and cloned it with `gh`. The clone also added the original repo as the `upstream` remote.
- Ran the tool checks from check 2 and the `curl.exe` test from check 4.

| Tool | Result |
| --- | --- |
| node | Was v24.12.0, below the required 24.22.1. Upgraded to v24.22.3 |
| npm | 11.13.0 |
| git | 2.52.0 |
| `curl.exe -i https://api.github.com/repos/panaversity/learn-mcp` | 200 OK, `application/json`, `default_branch` = `main` |

**Problems and fixes**
- `winget upgrade OpenJS.NodeJS.LTS` said "No installed package found". My Node was installed under the Node 24 package, and winget's "LTS" package is Node 26. The fix was `winget install OpenJS.NodeJS.24`, which upgraded it in place.
- `npx cf --version` first fetched a temporary `cf@0.15.0`. The real Cloudflare CLI is `cf` 1.x, which each step installs for itself (Step 01 got 1.1.0).

**Where it stands.** `step-00-readiness-check/NOTES.md` is committed and pushed with the tag `step-00-done`. Checks 1, 3, 5, 6 and 7 and the reflection still say TBD, because they depend on my own answers.

---

## Step 01: Hello world

**What it is.** The smallest useful remote MCP server: two tools, `greet` and `get_time`, in TypeScript on Cloudflare Workers over Streamable HTTP, with no auth yet. Stockroom (the fictional client) wants proof that its customers can reach a server of mine from Claude and ChatGPT.

**Live URL:** `https://learn-mcp-step-01.malik-asad1x.workers.dev/mcp`

**What I built** (in `step-01-hello-world/`)

| File | Purpose |
| --- | --- |
| `src/index.ts` | `createMcpHandler` created once at module level. Its factory builds a fresh `McpServer` for every request |
| `src/tools.ts` | `greet` (required `name`) and `get_time` (optional IANA `timezone`), with Zod 4 schemas and read-only annotations |
| `cloudflare.config.ts` | Worker `learn-mcp-step-01`, `compatibilityDate` 2026-12-12 (UTC) |
| `test/index.test.ts` | Tool list, greeting, bad-timezone error, and 20 concurrent `greet` calls |

**What I did, in order**
1. Agreed a plan: remote server, Streamable HTTP, one tool per action, stateless handler.
2. Scaffolded with `cf init` (cf 1.1.0) in a scratch folder, because it could overwrite the bootcamp's `README.md`, then copied the files in. Set the Worker name and date, added `@types/node`, and set `typecheck` to `cf workers types && tsc`.
3. Installed `agents` 0.36.0 and `@modelcontextprotocol/server` 2.4.0, the version that `agents` lists as its peer. This is SDK v2, not the old `@modelcontextprotocol/sdk`.
4. Wrote the two tools and the handler. Typecheck passed.
5. Ran `cf dev` and called both tools with `curl`.
6. Added the stateless test. 4 tests pass.
7. Ran the MCP Inspector against the local server and tested the tools in the browser.
8. Signed in with `npx cf auth login`, then deployed with `npm run deploy` (it runs `cf deploy`).
9. Checked the live URL: `tools/list` returns both tools and `greet` works.

### Screenshots

**The Inspector connected to my local server and listing both tools** (`learn-mcp-step-01`, MCP 2026-07-28):

![Inspector tools list](../step-01-hello-world/screenshots/01-inspector-tools-list.jpg)

**`greet` with `Amina`:**

![greet result](../step-01-hello-world/screenshots/02-inspector-greet-result.jpg)

**`get_time` with `Asia/Karachi`:**

![get_time result](../step-01-hello-world/screenshots/03-inspector-get-time-karachi.jpg)

**`get_time` with `Mars/Base`, the recoverable error:**

![get_time error](../step-01-hello-world/screenshots/04-inspector-invalid-timezone-error.jpg)

**The deployed Worker in the Cloudflare dashboard:**

![Cloudflare Workers dashboard](../step-01-hello-world/screenshots/05-cloudflare-worker-deployed.jpg)

**Problems and fixes**
- **Deploy failed with "register a workers.dev subdomain".** The account had none yet. After the account's subdomain existed (`malik-asad1x.workers.dev`), the deploy worked. I did not register the `premiumlogicpiaic` name I was asked for, because the subdomain already existed and changing it would move every Worker. It is still possible from the dashboard's "Change account subdomain" page.
- **TLS errors right after deploy.** Requests to the new URL failed with a handshake error for about two minutes, while Cloudflare issued the certificate. It worked on the fifth retry.
- **The first test timed out.** The first request has to load the whole SDK in the Workers runtime. I raised `testTimeout` to 30 seconds.
- **`npm audit` reports 1 high-severity issue in `vite-plus`.** The scaffold pins it. It only affects build tooling, so I left it.

**What is still open for Step 01**
- Test the server in Claude (**Customize → Connectors**) and in ChatGPT, and save `claude.png` and `chatgpt.png` in the step folder.
- Fill in the reflection and practice-answers lines in `step-01-hello-world/NOTES.md`.
- Commit, tag `step-01-done`, push, and submit the form.

**Not verified.** I never showed that the concurrency test fails against a server built once at module level, so it proves the current design works, not that it would catch the mistake.

---

## How I am working

- Claude writes the code and runs commands, and I approve them. The README's default is that Claude never commits or pushes. For Step 00 I asked for the commit and the push explicitly, and that was done in my own fork only.
- Nothing goes to `panaversity/learn-mcp`. No pull requests to the bootcamp repo.
- No keys are committed. The Cloudflare login lives in the CLI's own store, not in the repo.
