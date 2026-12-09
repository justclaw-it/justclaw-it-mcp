import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { parseServerVersion, compare, liveVersion } from "./check-server-version.mjs";

const reply = (v) => ({ jsonrpc: "2.0", id: 1, result: { serverInfo: { name: "justclaw-it", version: v } } });

test("parseServerVersion reads a JSON reply", () => {
  assert.equal(parseServerVersion(JSON.stringify(reply("1.30.0"))), "1.30.0");
});

test("parseServerVersion reads an SSE reply", () => {
  assert.equal(parseServerVersion(`event: message\ndata: ${JSON.stringify(reply("2.0.1"))}\n\n`), "2.0.1");
});

test("parseServerVersion rejects a reply without a version", () => {
  assert.throws(() => parseServerVersion('{"result":{}}'), /no serverInfo.version/);
});

test("compare passes on equal versions and names both on a mismatch", () => {
  assert.equal(compare("1.30.0", "1.30.0"), null);
  assert.match(compare("1.13.0", "1.30.0"), /1\.13\.0.*1\.30\.0/);
});

test("compare allows a registry revision: same major.minor, higher patch", () => {
  assert.equal(compare("1.30.1", "1.30.0"), null);
  assert.equal(compare("1.30.7", "1.30.0"), null);
  assert.match(compare("1.30.0", "1.30.1"), /1\.30\.0.*1\.30\.1/);   // behind the live one
  assert.match(compare("1.30.1", "1.31.0"), /1\.30\.1.*1\.31\.0/);   // the SDK moved on: republish
  assert.match(compare("1.31.1", "1.30.0"), /1\.31\.1.*1\.30\.0/);
  assert.match(compare("2.30.1", "1.30.0"), /2\.30\.1.*1\.30\.0/);
  assert.match(compare("x.y.z", "1.30.0"), /x\.y\.z/);
});

test("liveVersion posts initialize and returns serverInfo.version", async () => {
  let seen;
  const srv = createServer((req, res) => {
    let b = "";
    req.on("data", (c) => (b += c));
    req.on("end", () => {
      seen = JSON.parse(b);
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(reply("9.9.9")));
    });
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  try {
    assert.equal(await liveVersion(`http://127.0.0.1:${srv.address().port}/mcp`), "9.9.9");
    assert.equal(seen.method, "initialize");
  } finally {
    srv.close();
  }
});
