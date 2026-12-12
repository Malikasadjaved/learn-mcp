# Study guide: from Step 01 to the exam

A guide for the rest of the bootcamp. It is built from the repo's own README and step READMEs (the roadmap, prerequisites and `AGENTS.md`), so the step descriptions below come from there. Where I only know a step from its one-line roadmap entry, I say so. Read each step's own README before you start it, because it is the authority.

See [progress-notes.md](progress-notes.md) for what I have already done.

## 1. What I should already understand (Steps 00 and 01)

Check yourself without looking at the code. If you can't answer one, re-read the lesson in brackets.

| Idea | In one sentence | Book lesson |
| --- | --- | --- |
| Host, client, server | The AI app (Claude, ChatGPT) is the host and runs an MCP client. My Worker is the server that offers tools | 17.1 |
| Remote vs local server | A remote server is reached by an HTTPS URL and serves everyone. A local (stdio) server only runs on one computer | 17.1 |
| Streamable HTTP at `/mcp` | The transport that lets a client talk to a server over an ordinary HTTPS URL | F2 |
| Stateless server | No protocol sessions and no `initialize` handshake in the 2026-07-28 spec. Each request carries the protocol version and the client's capabilities, so any copy of the Worker can answer it | 17.4 |
| Why the factory builds a server per request | A module-level `McpServer` is shared by every request on the same isolate, so concurrent calls would collide and data could leak between users | 17.4 |
| Tools are prompts | The model chooses tools from their name, description and input schema, so those are the interface | 17.2 |
| Recoverable errors | A tool returns a clear error the model can act on (like my unknown-timezone message), not an opaque crash | 17.3 |
| Zod schemas | One schema gives the TypeScript type, the runtime check and the JSON Schema. Zod 4 only | 14.4, 14.5 |
| `await` | `fetch` returns a promise and `await` waits for it | 14.8 |
| Compatibility date | Set to today's date in UTC, because a local date ahead of UTC is rejected | F6 |
| Secrets | Keys go in `.dev.vars` locally (git-ignored) and in `cf workers secrets` in production. Never in code or a commit. If a key is pushed, rotate it first | 14.7, F0, F6 |

## 2. Habits that matter in every step

- **Plan before code.** Ask Claude for a plan, read it against the step's README, then approve (lesson 12.3).
- **Read the diff before you commit.** You commit, tag and push, normally in GitHub Desktop.
- **Test with the Inspector before deploying**, so you know whether a fault is in the server or in the connector setup.
- **Keep each step self-contained.** A step starts from a copy of the previous step's code and never imports from another step.
- **One Worker per step**, named `learn-mcp-step-NN`, so earlier steps stay live.
- **Tests beat grades.** A failing test or a cross-tenant leak means the step is not done.
- **Write the reflection yourself** in each step's `NOTES.md`: what I learned, what was hard, what I will learn next.
- **Never keep request data in module scope.** Anything that must last goes in a store (KV, D1, Neon or a Durable Object).

## 3. The road ahead

The seven stages and their estimated hours come from the main README. The one-line descriptions are from its roadmap table.

| Stage | Steps | Hours | Goal |
| --- | --- | --- | --- |
| 1. A remote MCP server | 1 to 4 | 18 to 22 | Ship a signed-in MCP server, with companies and roles, to Claude and ChatGPT |
| 2. Multi-tenant business data and retrieval | 5 to 8 | 28 to 36 | 3NF schema, row-level security, shared and dedicated databases, search by meaning with citations |
| 3. Screens and know-how | 9 and 10 | 10 to 12 | React widgets in chat, and skills shipped with the server |
| 4. State and long work | 11 to 15 | 18 to 24 | Drafts, rate limits, bulk imports, durable jobs, tasks and events, all tenant-scoped |
| 5. Production | 16 to 18 | 16 to 20 | Harden, test, evaluate, observe and release safely |
| 6. A product | 19 to 21 | 35 to 50 | Intent-driven dashboard, billing, and a complete client app |
| 7. Exam ready | 22 to 24 | 28 to 34 | Know every exam domain, fix weak ones, meet the readiness gate |

### Step by step

| Step | Topic | What to get ready for it |
| --- | --- | --- |
| 02 | Tool design: a notes toolset (`list_notes`, `get_note`, `create_note`, `delete_note`) on Workers KV | Read book lessons 17.2, 17.3, 14.5, 17.4 and 17.7. Know what a KV namespace is. KV is eventually consistent, so a change can take up to a minute to reach other regions |
| 03 | Resources and prompts, the other two MCP primitives | Be able to say when a resource or prompt beats a tool |
| 04 | Auth with Better Auth and D1: sign-in, companies (tenants) and roles | Cloudflare D1 (a new database per step from here). OAuth basics. **Milestone:** record a project defence video |
| 05 | Relational databases on Neon: design a sales schema through 1NF to 3NF, with read-only tools | A Neon account. SQL joins and keys (Step 00 check 5). A Neon branch per step from here |
| 06 | Production data tools: Hyperdrive, pagination, transactions, row-level security | Postgres row-level security. Hyperdrive is Cloudflare's connection pooler |
| 07 | Multi-tenancy: isolation models, tenant context in every call, cross-tenant tests | The company comes only from the verified token, never from tool input |
| 08 | Search by meaning with pgvector. Cites its sources or abstains. **Milestone:** project defence | Embeddings (Workers AI `bge-m3`, 1,024 dimensions) |
| 09 | MCP Apps: fixed React widgets that tools return | Basic React |
| 10 | Skills over MCP: a shared playbook plus per-company skills. **Milestone** | What an agent skill is (book lesson 16.1) |
| 11 | Durable Objects: per-user state such as drafts and rate limits | When strong consistency is needed, and how to name an object by company and user |
| 12 | Queues: bulk imports in batches with retries | Delivery is at least once, so writes must be idempotent |
| 13 | Cloudflare Workflows: durable multi-step jobs | Retries, sleeps and waiting for events |
| 14 | Tasks: long-running work a tool starts and the model checks on | Builds on the Step 13 Workflow |
| 15 | Events. **Milestone** | A newer MCP extension, so client support is still rolling out |
| 16 | Security hardening: threat model, least privilege, elicitation confirmations, prompt injection, secrets, audit | Treat tool output as untrusted |
| 17 | Testing, evals and observability | The eval script calls the Claude API, which costs a little. With no API credits, a manual eval pass in both clients is accepted |
| 18 | Deploy and test on claude.ai, Claude Desktop and ChatGPT. **Milestone** | A working end-to-end deploy from steps 1 to 17 |
| 19 | Generative UI dashboard | Steps 9 and 10 |
| 20 | Billing and distribution: Stripe in test mode, usage limits, directory listings | A Stripe test account |
| 21 | Capstone: a complete client-ready MCP app. **Milestone** | A required core plus at least two justified extras |
| 22 to 24 | Exam prep: the blueprint mapped to my fork, fault drills on a throwaway branch, timed mock exams | Never open the mock or sample exam questions early |

I only know steps 3 to 24 from the roadmap lines and `AGENTS.md`, not from reading their READMEs, so check each one before starting it.

## 4. Accounts and costs

- **Needed now:** Cloudflare (done), a Claude plan with Claude Code, and a ChatGPT account that can add a custom MCP server.
- **Needed from Step 05:** a Neon account.
- **Needed at Step 20:** a Stripe account in test mode.
- **Free-plan limits to watch:** Neon allows 10 branches per project and Cloudflare allows 10 D1 databases per account, and the bootcamp uses one of each per step. The [Costs and cleanup](../docs/costs-and-cleanup.md) guide says what to delete after grading.
- **Cloud tip:** keep the computer awake in long runs (Claude Desktop **Settings → Desktop app → Keep computer awake**).

## 5. Exam preparation

The bootcamp prepares for the CCDV-F exam (Claude Certified Developer: Foundations) and its Panaversity mirror, PCDV-F. Steps 1 to 24 each end with practice questions in the exam style (15 each in steps 1 to 21, 10 in steps 22 to 24). They carry a domain and objective, and Step 22 totals your results by domain.

Domains that Step 01's questions touched:
- Domain 1: Agents and Workflows
- Domain 2: Applications and Integration
- Domain 3: Claude Code
- Domain 4: Eval, Testing, and Debugging
- Domain 8: Tools and MCP

How to use the questions: answer them without AI and without the code open, write your answers on one line in the step's `NOTES.md`, then check the key. If you miss one, read the lesson it names.

## 6. A weekly routine

1. Before a step: sync the fork, read the step README and its "Learn first" lessons.
2. During: plan, build, run the Inspector, test, deploy.
3. After: connect Claude and ChatGPT, take the screenshots, fill in `NOTES.md`, answer the practice questions, review the diff, commit, tag and push.
4. At the end of each stage: re-read the "What I should already understand" table above and add rows for the new ideas.

## 7. Commands I have used

```text
npm install                  # install a step's dependencies
npm run dev                  # local server at http://localhost:5173/mcp
npm run typecheck            # cf workers types && tsc
npm test                     # tests in the Workers runtime
npm run deploy               # cf deploy
npx cf auth login            # sign in to Cloudflare (once, in the browser)
npx @modelcontextprotocol/inspector --web --transport http --server-url http://localhost:5173/mcp --protocol-era modern
```
