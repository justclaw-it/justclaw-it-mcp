# JustClaw-It MCP: install guide for Cline

JustClaw-It MCP is a hosted, remote MCP server (streamable HTTP) at `https://justclaw.it.com/mcp`. Nothing to build or run locally: you only add a server entry to Cline's MCP settings.

## 1. Get a free API key (optional for search)

Search works with no key (small daily limit per network). Free account, no card: 50 searches a day and 15 full-code pulls a week. Pulling code and the other tools need a key: get one at https://justclaw.it.com/signup (no card). Keys look like `cobalt_live_...`.

## 2. Add the server to Cline

**Cline CLI** (one command; checked against Cline CLI 3.0.74, it writes `cline_mcp_settings.json` for you):

```sh
cline mcp add justclaw-it --transport streamable-http --yes https://justclaw.it.com/mcp
```

With a key, add `--header "Authorization: Bearer <YOUR_API_KEY>"`.

**Cline in VS Code**: open MCP Servers > Configure MCP Servers and add this under `mcpServers`:

```json
{
  "mcpServers": {
    "justclaw-it": {
      "type": "streamableHttp",
      "url": "https://justclaw.it.com/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_API_KEY>"
      },
      "disabled": false
    }
  }
}
```

Keep the `headers` block: without a key only `search_components` works (small daily limit per network, metadata and links only); every other tool is refused.

Do not use `npx` or `@justclaw-it/cli` for this: the server is remote and needs no local process.

## 3. Check it works

Restart or refresh Cline's MCP servers, then ask: *"search JustClaw-It for a stripe webhook handler"*. Cline should call `search_components` and return ranked results, each with a GitHub permalink and licence.
