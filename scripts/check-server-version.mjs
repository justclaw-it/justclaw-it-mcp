#!/usr/bin/env node
// Fails when server.json's "version" differs from the version the live server reports in its MCP
// initialize reply (serverInfo.version). The Official MCP Registry only changes when someone publishes a
// new version, so this is what stops the registry entry (and server.json) from silently falling behind.
// A network failure is reported and skipped, not a mismatch (same rule as sync-readme.mjs).
//
//   node scripts/check-server-version.mjs
//
// JUSTCLAW_MCP_URL overrides the server URL (used by the tests).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const MCP_URL = process.env.JUSTCLAW_MCP_URL || "https://justclaw.it.com/mcp";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Reads serverInfo.version from a JSON or text/event-stream reply to initialize.
export function parseServerVersion(body) {
  const candidates = [body, ...body.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5))];
  for (const c of candidates) {
    try {
      const v = JSON.parse(c)?.result?.serverInfo?.version;
      if (typeof v === "string" && v) return v;
    } catch { /* try the next candidate */ }
  }
  throw new Error("no serverInfo.version in the initialize reply");
}

export async function liveVersion(url = MCP_URL) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "server-json-check", version: "1" } },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return parseServerVersion(await res.text());
}

export function compare(fileVersion, live) {
  return fileVersion === live ? null : `server.json version is ${fileVersion} but the live server reports ${live}. Update server.json, then republish to the Official MCP Registry (mcp-publisher publish).`;
}

async function main() {
  const fileVersion = JSON.parse(readFileSync(join(root, "server.json"), "utf8")).version;
  let live;
  try {
    live = await liveVersion();
  } catch (e) {
    console.log(`check-server-version: could not read the live version (${e.message}); skipped`);
    return;
  }
  const problem = compare(fileVersion, live);
  if (problem) {
    console.error(`check-server-version: ${problem}`);
    process.exit(1);
  }
  console.log(`check-server-version: ok (${live})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
