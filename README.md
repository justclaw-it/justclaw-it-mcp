<p align="center"><a href="https://justclaw.it.com/signup"><img src="https://raw.githubusercontent.com/justclaw-it/justclaw-it-mcp/main/assets/readme-hero-dark.png" alt="JustClaw-It MCP. Stop searching. Start shipping. Real, licence-checked open-source components for your coding agent." width="100%"></a></p>

# JustClaw-It MCP: real components for your coding agent

[![JustClaw-It MCP connector – tool definition quality and endpoint health on Glama](https://glama.ai/mcp/connectors/com.it.justclaw/justclaw-it/badges/score.svg)](https://glama.ai/mcp/connectors/com.it.justclaw/justclaw-it)
[![Listed on clauderules.net](https://clauderules.net/api/badge/com-it-justclaw-justclaw-it)](https://clauderules.net/mcp/com-it-justclaw-justclaw-it)

<p align="center"><b><a href="https://justclaw.it.com/signup">Start free, no card</a></b> &nbsp;·&nbsp; <a href="https://justclaw.it.com/pricing">Pricing</a> &nbsp;·&nbsp; <a href="https://justclaw.it.com/docs">Docs</a> &nbsp;·&nbsp; <a href="https://justclaw-it.pro">Try the builder</a></p>

> [!IMPORTANT]
> **The JustClaw-It.pro builder is live: December 26, 2026.** One sentence in, a real app out, built from the same library this MCP serves. [See what it does](#the-builder-justclaw-itpro) or open **https://justclaw-it.pro**.

JustClaw-It MCP is a remote MCP server over <!-- facts:count -->**11 million+ components indexed**<!-- /facts:count --> from public open-source repositories, each quality-scored. It lets Claude Code, Cursor, Codex, Windsurf, Claude Desktop, OpenClaw and Hermes search the permissive and weak-copyleft part of that index, <!-- facts:pullable -->**over 8.8 million**<!-- /facts:pullable --> components under those licences, instead of hallucinating code. Every result comes with a GitHub permalink and its licence (read live from the server). Search works with no key (small daily limit per network). Free account, no card: 50 searches a day and 15 full-code pulls a week.

This repo is the **connector**: a one-command installer, agent skills, and manual config snippets. The server itself is a hosted service at `https://justclaw.it.com/mcp`.

## Why developers use it

- **Real code, not guesses.** Every result comes with its GitHub permalink, licence and copyright holder, so you can check where it came from.
- **Scored before you see it.** Each component carries five sub-scores and a 0–10 composite, and low scorers are hidden by default.
- **Free to try in a minute.** Search works with no key. A free account needs no card.
- **No surprise bill.** Every plan has a hard cap: when credits run out, pulls pause. You are never billed extra.
- **Works where you already code.** Claude Code, Cursor, VS Code, Codex, Windsurf, Claude Desktop, OpenClaw, Hermes, Claude.ai and ChatGPT.

<p align="center"><img src="https://raw.githubusercontent.com/justclaw-it/justclaw-it-mcp/main/assets/readme-how-it-works-dark.png" alt="How it works: 1. Search, free and with no key. 2. Pull, one credit for full source with licence and GitHub permalink. 3. Ship, with the attribution header kept." width="100%"></p>

## One-line install

Search works with no key, so you can try it first. For pulls, get a free key at **https://justclaw.it.com/signup** (no card), then run the line for your client. Replace `<YOUR_API_KEY>` with your `cobalt_live_…` key.

**Claude Code**

```sh
claude mcp add --transport http --scope user justclaw-it https://justclaw.it.com/mcp --header "Authorization: Bearer <YOUR_API_KEY>"
```

**Cursor**: open this install link, then put your key in place of `<YOUR_API_KEY>` in Cursor's MCP settings:

[Add JustClaw-It to Cursor](https://cursor.com/link/mcp/install?name=justclaw-it&config=eyJ1cmwiOiJodHRwczovL2p1c3RjbGF3Lml0LmNvbS9tY3AiLCJoZWFkZXJzIjp7IkF1dGhvcml6YXRpb24iOiJCZWFyZXIgPFlPVVJfQVBJX0tFWT4ifX0=)

or paste the deeplink into your browser:

```text
cursor://anysphere.cursor-deeplink/mcp/install?name=justclaw-it&config=eyJ1cmwiOiJodHRwczovL2p1c3RjbGF3Lml0LmNvbS9tY3AiLCJoZWFkZXJzIjp7IkF1dGhvcml6YXRpb24iOiJCZWFyZXIgPFlPVVJfQVBJX0tFWT4ifX0=
```

**VS Code**

```sh
code --add-mcp '{"name":"justclaw-it","type":"http","url":"https://justclaw.it.com/mcp","headers":{"Authorization":"Bearer <YOUR_API_KEY>"}}'
```

**Codex CLI**: the key is read from an environment variable, so set it in your shell profile too:

```sh
export JUSTCLAW_IT_API_KEY=<YOUR_API_KEY>
codex mcp add justclaw-it --url https://justclaw.it.com/mcp --bearer-token-env-var JUSTCLAW_IT_API_KEY
```

**Claude.ai and ChatGPT** (no key): add `https://justclaw.it.com/mcp/signin` as a custom connector and sign in with your JustClaw-It account. Use that address, not `https://justclaw.it.com/mcp`: only `/mcp/signin` asks you to sign in, so a connector added at `/mcp` gets keyless search only. The `/mcp` address is for clients that send an API key header (the commands above).

Then restart the client and ask it: *"search JustClaw-It for a stripe webhook handler"*. Windsurf, Claude Desktop, OpenClaw, Hermes and any other MCP client: see [Manual setup](#manual-setup); every config is also in [`examples/`](examples/).

## Installer CLI

```sh
npx @justclaw-it/cli init
```

or, without npm on your PATH:

```sh
curl -fsSL https://justclaw.it.com/install | sh
```

1. Paste your API key, or press Enter to open **https://justclaw.it.com/signup** (free, no card).
2. The CLI checks the key with a live `tools/list` call.
3. It finds the agents on your machine and adds the `justclaw-it` MCP server to each one. Every edited file is backed up first, as `<file>.justclaw-it-bak-<timestamp>`. An old `justclaw` entry from a previous install is detected and replaced, so you never end up with both.
4. Restart your agent and ask: *"search JustClaw-It for a stripe webhook handler"*.

```sh
npx @justclaw-it/cli doctor                 # connection, tier/usage, which agents are configured
npx @justclaw-it/cli doctor --search "jwt auth middleware express"
npx @justclaw-it/cli uninstall              # removes the entries and skills it added
```

Non-interactive: `JUSTCLAW_IT_API_KEY=cobalt_live_… npx @justclaw-it/cli init --yes`. To limit it to some clients: `--clients claude-code,cursor`. To skip the skills: `--no-skills`.

Requires Node.js 18.17+. Zero runtime dependencies.

### Upgrading from a pre-release

`npx @justclaw-it/cli init` cleans up after pre-release installs: old `justclaw` MCP entries in your agents' configs and the old `justclaw-search`, `justclaw-pull` and `justclaw-starter` skill dirs are removed automatically and replaced by `justclaw-it` and `justclaw-it-*`. The old `justclaw` command no longer exists; use `justclaw-it` (or `npx @justclaw-it/cli`). A key saved in `~/.config/justclaw/` is moved to `~/.config/justclaw-it/`, and `JUSTCLAW_API_KEY` is still read if `JUSTCLAW_IT_API_KEY` is unset. Two env var names changed with it: Hermes' `~/.hermes/.env` key line `JUSTCLAW_API_KEY` becomes `JUSTCLAW_IT_API_KEY`, and the Claude Desktop bridge's `JUSTCLAW_AUTH` becomes `JUSTCLAW_IT_AUTH`. `init` rewrites both for you.

## What the tools do

<!-- facts:tools -->
11 tools. Read live from the server.

| Tool | What it does | Who can call it | Credits |
| --- | --- | --- | --- |
| `search_components` | Search open-source code components (functions, classes, handlers from public GitHub repositories) by describing a job in plain words. | Free, no key needed | 0 |
| `find_similar` | Find other library components that do the same job as one component id, to compare scores, licences and stacks. | Free key | 0 |
| `list_categories` | List the library's categories (function tags), most-used first, with component counts: the values search_components accepts as `category`. | Free key | 0 |
| `get_component` | Pull one component's full source code with its licence, copyright holder, `source_url` (GitHub link) and an attribution header to keep with the copied code. | Free key | 1 per pull |
| `check_component_security` | Look up known security advisories (severity, CVSS, fixed versions) for library components, GitHub repositories or exact package versions. | Free key | 0 |
| `library_stats` | Live size and make-up of the library: components, source repositories, counts by licence class, SPDX licence and language, the `language` values search_components accepts, the server version and deprecated names. | Free key | 0 |
| `list_licenses` | Look up the licence (SPDX id and class) and copyright holder of ONE library repository, given as its exact owner/name or GitHub URL, or count repositories by licence (summary=true). | Free key | 0 |
| `get_component_bundle` | Pull one component together with the files it imports from its own repository, with licence headers, a manifest of packages and the imports that could not be resolved. | Pro and Team | 3 |
| `compose_starter` | Generate a small runnable starter project with a NOTICE from a description. | Pro and Team | 10 |
| `get_license_report` | Licence report for YOUR project's dependencies, read from the lockfiles you pass: each package's licence, its class and whether it can ship in closed-source software; also CycloneDX/SPDX SBOMs, a NOTICE, or a compliance bundle for library ... | Free key | summary free on paid plans, 5 credits on Free; CycloneDX/SPDX documents 5 credits each; the compliance bundle (format=compliance) costs the same as the summary |
| `whoami` | Where your account stands: email, plan, credits left, searches left today, full-code pulls left this period, the free re-pull window and when the period resets. | Free key | 0 |

`search_components` hides results whose 0-10 quality score is below 6 by default (unscored results are kept). Pass a lower `quality_floor` (2, or 0 for everything) when a niche query needs more results.
<!-- /facts:tools -->

Search and the other discovery tools cost 0 credits, with fair-use rate limits. A pull (`get_component`) costs 1 credit. `search_components` works with no key (small daily limit per network) and returns metadata and links, not code. Every other tool needs a free account: an API key, or an OAuth sign-in when you add `https://justclaw.it.com/mcp` as a connector in Claude.ai or ChatGPT. Free account, no card: 50 searches a day and 15 full-code pulls a week. The same list, with access and credit cost, is live at https://justclaw.it.com/facts.json.

Each component carries 5 sub-scores (completeness, code quality, deployability, reusability, strategic value) and a `composite` 0–10. Filter with `min_composite`.

<!-- facts:categories -->
Categories (the values `category` accepts): `ai`, `ui`, `auth`, `database`, `payments`, `pos`, `crm`, `voice`, `email`, `infra`, `integration`, `automation`, `analytics`, `files`, `realtime`, `scraping`, `dev-tools`, `testing`, `security`, `search`, `chat`, `cli`.
<!-- /facts:categories -->

## Skills

`justclaw-it init` also installs three [Agent Skills](https://agentskills.io) into Claude Code (`~/.claude/skills`), OpenClaw (`~/.openclaw/skills`) and Hermes (`~/.hermes/skills`):

- **justclaw-it-search**: search before writing common components; pick by fit, quality score and licence; always keep the attribution headers.
- **justclaw-it-pull**: pull a component or bundle into the project with attribution, `THIRD_PARTY_LICENSES` and dependencies.
- **justclaw-it-starter** (Pro and Team): compose a new starter project.

To install them manually, copy `skills/<name>/` into your agent's skills directory. On OpenClaw you can also run `openclaw skills install justclaw-it-search` (from ClawHub).

## Manual setup

Replace `<YOUR_API_KEY>` with your `cobalt_live_…` key. Auth is a standard `Authorization: Bearer` header on `https://justclaw.it.com/mcp` (Streamable HTTP).

<details open><summary><b>Claude Code</b></summary>

```sh
claude mcp add --transport http --scope user justclaw-it https://justclaw.it.com/mcp \
  --header "Authorization: Bearer <YOUR_API_KEY>"
```
</details>

<details><summary><b>Cursor</b>: <code>~/.cursor/mcp.json</code></summary>

```json
{
  "mcpServers": {
    "justclaw-it": {
      "url": "https://justclaw.it.com/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}
```
</details>

<details><summary><b>VS Code</b>: <code>.vscode/mcp.json</code> or your user <code>mcp.json</code></summary>

VS Code asks for the key once and stores it:

```json
{
  "inputs": [
    { "type": "promptString", "id": "justclaw-it-key", "description": "JustClaw-It API key", "password": true }
  ],
  "servers": {
    "justclaw-it": {
      "type": "http",
      "url": "https://justclaw.it.com/mcp",
      "headers": { "Authorization": "Bearer ${input:justclaw-it-key}" }
    }
  }
}
```
</details>

<details><summary><b>Windsurf</b>: <code>~/.codeium/windsurf/mcp_config.json</code></summary>

```json
{
  "mcpServers": {
    "justclaw-it": {
      "serverUrl": "https://justclaw.it.com/mcp",
      "headers": { "Authorization": "Bearer <YOUR_API_KEY>" }
    }
  }
}
```
</details>

<details><summary><b>Claude Desktop</b>: <code>claude_desktop_config.json</code></summary>

The config file is at `~/Library/Application Support/Claude/` on macOS, `%APPDATA%\Claude\` on Windows, and `~/.config/Claude/` on Linux. Claude Desktop reaches remote servers through the `mcp-remote` bridge, so it needs Node.js:

```json
{
  "mcpServers": {
    "justclaw-it": {
      "command": "npx",
      "args": ["-y", "mcp-remote@0.15.2", "https://justclaw.it.com/mcp", "--header", "Authorization:${JUSTCLAW_IT_AUTH}"],
      "env": { "JUSTCLAW_IT_AUTH": "Bearer <YOUR_API_KEY>" }
    }
  }
}
```
</details>

<details><summary><b>Codex CLI</b>: <code>~/.codex/config.toml</code></summary>

```toml
[mcp_servers.justclaw-it]
url = "https://justclaw.it.com/mcp"
http_headers = { "Authorization" = "Bearer <YOUR_API_KEY>" }
```

Or keep the key out of the file: `bearer_token_env_var = "JUSTCLAW_IT_API_KEY"` instead of `http_headers`, with `JUSTCLAW_IT_API_KEY` set in your environment.
</details>

<details><summary><b>OpenClaw</b></summary>

```sh
openclaw mcp set justclaw-it '{"url":"https://justclaw.it.com/mcp","transport":"streamable-http","headers":{"Authorization":"Bearer <YOUR_API_KEY>"}}'
openclaw mcp reload    # if a gateway is already running
```
</details>

<details><summary><b>Hermes Agent</b>: <code>~/.hermes/config.yaml</code></summary>

```yaml
mcp_servers:
  justclaw-it:
    url: "https://justclaw.it.com/mcp"
    headers:
      Authorization: "Bearer ${JUSTCLAW_IT_API_KEY}"
```

and in `~/.hermes/.env`:

```sh
JUSTCLAW_IT_API_KEY=<YOUR_API_KEY>
```
</details>

<details><summary><b>Any other MCP client</b></summary>

```json
{ "mcpServers": { "justclaw-it": { "url": "https://justclaw.it.com/mcp", "headers": { "Authorization": "Bearer <YOUR_API_KEY>" } } } }
```
</details>

## Pricing

Usage runs on credits: search is free, one credit is one component pull. Every plan has a hard cap, so there's no surprise bill. Live prices: **https://justclaw.it.com/pricing**

<!-- facts:plans -->
| Plan | Price | Credits |
| --- | --- | --- |
| Free | $0 | 15 pulls a week, plus 15 bonus pulls in your first month. No card. |
| Solo | $9/month | 500 pulls a month |
| Pro | $19/month | 2,000 pulls a month |
| Team | $49/month | 6,000 pulls a month |
<!-- /facts:plans -->

**Upgrade when it earns it** (as listed on the pricing page, December 2026):

- **Credits roll over.** Paid plans refill every month, and unused credits carry over up to a cap.
- **More room to search.** Free search covers 50 searches a day; Solo 1,000, Pro 5,000 and Team 15,000.
- **Pro and Team add bundles and starters**: a component with the files it imports, or a small runnable starter project, each with licences and install commands. Pro has 3 API keys and Team has 10.
- **24-Hour Builder Bonus.** Upgrade within 24 hours of your first pull for +100 rollover credits on Solo or +250 on Pro.
- **Top up any time on Pro and Team**: +200 credits for $9.

<p align="center"><b><a href="https://justclaw.it.com/signup">Start free, no card</a></b> &nbsp;·&nbsp; <a href="https://justclaw.it.com/pricing">Compare plans</a></p>

Details (rollover, top-ups, limits): https://justclaw.it.com/pricing

## The builder: JustClaw-It.pro

<p align="center"><a href="https://justclaw-it.pro"><img src="https://raw.githubusercontent.com/justclaw-it/justclaw-it-mcp/main/assets/readme-builder-dark.png" alt="JustClaw-It.pro, the AI app builder. Live December 26, 2026. 12 million+ components graded, 60,000+ repositories ingested, 147 design systems, 16 AI model providers, 35 workspace features, 6 full UI platforms." width="100%"></a></p>

**JustClaw-It.pro is live: December 26, 2026.** It is the AI app builder from the same team, running in your browser with nothing to install. You describe the app in one sentence, and it builds from proven, licence-checked parts before it writes anything new. Open it at **https://justclaw-it.pro**.

The builder in numbers (from the JustClaw-It.pro site, December 2026):

| Figure | What it is |
| --- | --- |
| **12 million+** | components graded in total. The live index counted at the top of this page is the part served today; the rest is kept in storage so the index stays lean |
| **60,000+** | repositories ingested, picked from targeted lists across every major git host |
| **147** | design systems to pick from: 13 of its own and 134 brand-inspired |
| **6** | full UI platforms built in: shadcn/ui, Radix Themes, MUI, Mantine, Chakra UI and daisyUI |
| **16,000** | Chrome extension components, the newest part of the library |
| **16** | AI model providers, with your own key: Anthropic, OpenAI, Google Gemini, xAI, Mistral, DeepSeek, Groq, Cerebras, Together AI, Fireworks AI, NVIDIA NIM, SiliconFlow, OpenRouter, Perplexity, Moonshot and Z.AI |
| **35** | workspace features across code, agent, ship, data and connect |
| **5** | ways to build: one-prompt Build it now, hands-on Vibe session, the Composer, a gated Pipeline, and import from GitHub, a ZIP or a template |
| **5** | automatic fix attempts when a build fails, before it asks you |
| **2** | approvals in the Pipeline: one before the build, one before the deploy |
| **16** | changes shipped in December 2026, across 9 separate days |

What you get:

- **Proven parts first.** A part goes in only when it passes licence, quality and security checks. Anything unknown or unscored stays out.
- **Attribution written for you.** Every project gets `ATTRIBUTION.md` and `COMPONENTS.json`.
- **Every turn is a version.** Read the diff, revert a file or restore any earlier version.
- **A full workspace around the agent.** Code editor, live preview, terminal, git, database and deploy in one project view.
- **One sentence to a live URL.** The Pipeline plans, builds, creates a private GitHub repository and a Neon database, and deploys to Vercel, with your approval at both key steps.
- **Your keys stay sealed.** Provider keys are encrypted with AES-256-GCM on the server and never sent back to the browser. You pay the provider directly.
- **The code is yours.** Download a ZIP, push to your own GitHub repository or deploy to your own Vercel account.

<p align="center"><b><a href="https://justclaw-it.pro">Open the builder</a></b> &nbsp;·&nbsp; <a href="https://justclaw.it.com/signup">Get a free JustClaw-It account</a></p>

## Security

- **Your key stays local.** The CLI writes it only into each agent's own config file (as the `justclaw-it` MCP entry), or the agent's env file for Hermes, plus `~/.config/justclaw-it/config.json` (mode 600) for `justclaw-it doctor`. Nothing is sent anywhere except `https://justclaw.it.com`. The key is never logged in full.
- **Backups.** Every file the CLI edits is copied to `<file>.justclaw-it-bak-<timestamp>` first. `justclaw-it uninstall` removes exactly what `init` added.
- **Open connector, closed server.** This repo, the CLI, the installer and the skills are MIT-licensed and auditable. The search service and its index are closed-source and hosted.
- **Licences are respected.** Every component carries its upstream SPDX licence and copyright, and the skills tell agents to keep attribution headers and to avoid copyleft or unlicensed code unless your project allows it.
- Lost or leaked key? Regenerate it at https://justclaw.it.com/account.

## Listed on

- **Official MCP Registry**: [`com.it.justclaw/justclaw-it`](https://registry.modelcontextprotocol.io/v0.1/servers/com.it.justclaw%2Fjustclaw-it/versions/latest)
- **Glama**: [JustClaw-It connector page](https://glama.ai/mcp/connectors/com.it.justclaw/justclaw-it)
- **Stork**: [JustClaw-It on Stork](https://www.stork.ai/mcp/com-it-justclaw-justclaw-it) [![Stork check](https://mcp.stork.ai/badge/com-it-justclaw-justclaw-it.svg)](https://www.stork.ai/mcp/com-it-justclaw-justclaw-it)

## Registry entry

[`server.json`](server.json) is this server's entry for the [official MCP Registry](https://registry.modelcontextprotocol.io) (remote Streamable HTTP server, optional bearer header). Its `version` is the version the live server reports in its MCP `initialize` reply (`serverInfo.version`); CI checks that daily and fails when they differ, since a registry version is immutable and each update needs a new one.

## Development

```sh
cd cli && npm test        # config-writer tests in a throwaway $HOME
node scripts/check-examples.mjs   # examples/ and server.json stay valid and in sync
node scripts/check-server-version.mjs   # server.json version equals the live serverInfo.version
node bin/justclaw-it.js doctor
```

Issues: https://github.com/justclaw-it/justclaw-it-mcp/issues

## License

The connector (this repo) is [MIT](LICENSE). Components returned by the service keep their own upstream licences.
