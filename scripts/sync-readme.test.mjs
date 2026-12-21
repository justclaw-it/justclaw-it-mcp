import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { LICENSE_REPORT_NAMES, SEARCH_INDEXED, apply, floorLabel, millionsFloor, problems, render, section, toolNames, visibleTools } from "./sync-readme.mjs";

const facts = {
  tool_count: 3,
  tools: [
    { name: "search_components", summary: "Search.", access: "free", key: "optional", credits: 0 },
    { name: "get_component", summary: "Pull | one.", access: "free", key: "required", credits: 1 },
    { name: "preview_example", summary: "Preview.", access: "invite", key: "required", credits: 25 },
  ],
  categories: ["ai", "pos", "crm", "voice"],
  plans: [
    { id: "free", name: "Free", price_usd_month: 0, credits: 15, signup_bonus: 15 },
    { id: "solo", name: "Solo", price_usd_month: 9, credits: 500 },
  ],
  public_components: 8502535,
  indexed_components: 10427618,
  search_default_quality_floor: 6,
};
const skeleton = [
  "an index of <!-- facts:count -->**9 million+ components indexed**<!-- /facts:count -->; search the <!-- facts:pullable -->**over 6.1 million**<!-- /facts:pullable --> under permissive or weak-copyleft licences",
  "<!-- facts:tools -->\n<!-- /facts:tools -->",
  "<!-- facts:categories -->\n<!-- /facts:categories -->",
  "<!-- facts:plans -->\n<!-- /facts:plans -->",
].join("\n\n");

test("rounds down to a tenth of a million, and to a whole million for the indexed total", () => {
  assert.equal(floorLabel(7652326), "7.6");
  assert.equal(floorLabel(6000000), "6");
  assert.equal(millionsFloor(10427618), 10);
  assert.equal(millionsFloor(10999999), 10); // never rounds up: the "+" stays true
});

const REPORT_NOTE = "summary free on paid plans, 5 credits on Free; CycloneDX/SPDX documents 5 credits each";
const withReport = (name) => ({
  ...facts,
  tools: [...facts.tools, { name, summary: "Licence report.", access: "free", key: "required", credits: 0, note: REPORT_NOTE }],
});

test("the licence report row shows the server's note, whichever name the server advertises", () => {
  assert.deepEqual(LICENSE_REPORT_NAMES, ["get_license_report", "licence_report"]); // new name preferred, old name accepted
  for (const name of LICENSE_REPORT_NAMES) {
    const f = withReport(name);
    const readme = apply(skeleton, render(f));
    assert.ok(toolNames(readme).includes(name), name);
    const row = readme.split("\n").find((l) => l.startsWith(`| \`${name}\` |`));
    assert.ok(row, name);
    assert.ok(row.endsWith(`| ${REPORT_NOTE} |`), row); // never "| 0 |"
    assert.deepEqual(problems(readme, f), [], name);
  }
});

test("both names give the same credits cell", () => {
  const cellFor = (name) => render(withReport(name)).tools.split("\n").find((l) => l.includes(`\`${name}\``)).split(" | ").pop();
  assert.equal(cellFor("get_license_report"), cellFor("licence_report"));
});

test("a README written for the old name fails the check against a server that advertises the new one, and vice versa", () => {
  const oldReadme = apply(skeleton, render(withReport("licence_report")));
  const newReadme = apply(skeleton, render(withReport("get_license_report")));
  assert.ok(problems(oldReadme, withReport("get_license_report")).some((p) => p.includes("missing: get_license_report")));
  assert.ok(problems(newReadme, withReport("licence_report")).some((p) => p.includes("missing: licence_report")));
});

test("a tool the server hides from callers is never listed", () => {
  assert.deepEqual(visibleTools(facts).map((t) => t.name), ["search_components", "get_component"]);
  const readme = apply(skeleton, render(facts));
  assert.doesNotMatch(readme, /preview_example/);
  assert.match(readme, /\n2 tools\. Read live from the server\./);
  assert.deepEqual(problems(readme, facts), []); // an older server that still lists it does not fail the check
});

test("check fails when the README names a tool that is not public", () => {
  const readme = apply(skeleton, render(facts)) + "\nTry preview_example.\n";
  assert.ok(problems(readme, facts).some((p) => p.includes("not public: preview_example")));
});

test("generated README matches the facts and passes the check", () => {
  const readme = apply(skeleton, render(facts));
  assert.deepEqual(toolNames(readme), ["search_components", "get_component"]);
  assert.match(readme, /\*\*10 million\+ components indexed\*\*/); // general size: indexed total, rounded down
  assert.match(readme, /\*\*over 8\.5 million\*\*/); // pulling: the pullable count
  assert.match(readme, /\| Solo \| \$9\/month \| 500 pulls a month \|/);
  assert.match(readme, /`pos`, `crm`, `voice`/);
  assert.match(readme, /Pull \\\| one\./);
  assert.deepEqual(problems(readme, facts), []);
  assert.equal(apply(readme, render(facts)), readme); // idempotent
});

test("check fails when the server has a tool the README does not list", () => {
  const readme = apply(skeleton, render(facts));
  const more = { ...facts, tools: [...facts.tools, { name: "extra_tool", summary: "Extra.", access: "free", key: "required", credits: 3 }] };
  assert.ok(problems(readme, more).some((p) => p.includes("missing: extra_tool")));
  const fewer = { ...facts, tools: facts.tools.slice(1) };
  assert.ok(problems(readme, fewer).some((p) => p.includes("does not have: search_components")));
});

test("check fails on a stale price or a count above the live one", () => {
  const readme = apply(skeleton, render(facts));
  const pricier = { ...facts, plans: [facts.plans[0], { ...facts.plans[1], price_usd_month: 10 }] };
  assert.ok(problems(readme, pricier).some((p) => p.includes("facts:plans")));
  const smaller = { ...facts, public_components: 5_000_000 };
  assert.ok(problems(readme, smaller).some((p) => p.includes("search covers over") && p.includes("floors to 5")));
  const smallerIndex = { ...facts, indexed_components: 9_400_000 };
  assert.ok(problems(readme, smallerIndex).some((p) => p.includes("10 million+ indexed") && p.includes("floors to 9")));
});

test("the indexed total and the pullable count are never mixed up", () => {
  const out = render(facts);
  assert.equal(out.count, "**10 million+ components indexed**");
  assert.equal(out.pullable, "**over 8.5 million**");
  assert.doesNotMatch(out.pullable, /10 million/);
});

test("a cold count, or a server without indexed_components, keeps the README's wording", () => {
  const readme = apply(skeleton, render(facts));
  assert.equal(apply(readme, render({ ...facts, public_components: null })), readme);
  assert.equal(render({ ...facts, indexed_components: null }).count, null);
  const older = { ...facts };
  delete older.indexed_components;
  assert.equal(render(older).count, null);
  assert.equal(apply(readme, render(older)).includes("10 million+ components indexed"), true);
  assert.equal(render({ ...facts, indexed_components: 999_999 }).count, null); // nonsense: not shown as "0 million+"
});

test("the committed README has every section", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const name of ["count", "pullable", "tools", "categories", "plans"]) assert.match(readme, new RegExp(`<!-- facts:${name} -->`));
  assert.ok(toolNames(readme).length >= 10);
});

test("the committed README states the general size as N million+ (the indexed total) and names no invite-only tool", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  assert.match(section(readme, "count"), /\*\*\d+ million\+ components indexed\*\*/);
  assert.match(section(readme, "pullable"), /over \d+(\.\d+)? million/);
  assert.doesNotMatch(readme, /\b(build_app|get_build|adapt_component)\b/);
});

test("the README never attaches the indexed size to search or pull wording (review 2026-12-06)", () => {
  const readme = apply(skeleton, render(facts));
  for (const bad of [
    "It lets agents search **10 million+ components indexed** from public repositories.",
    "your agent searches 10 million+ components indexed",
    "reuse source-backed code from 10 million+ components",
    "pull from over 12 million+ components",
  ]) {
    assert.match(bad, SEARCH_INDEXED, bad);
    assert.ok(problems(`${readme}\n${bad}`, facts).some((p) => p.includes("indexed size to search/pull wording")), bad);
  }
  for (const good of [
    "a remote MCP server over **10 million+ components indexed**. It lets agents search the permissive part of that index, **over 8.5 million** components.",
    "search the over 8.5 million under permissive or weak-copyleft licences (an index of 10 million+ components)",
    "Search is free; 10 million+ components indexed.",
  ]) {
    assert.doesNotMatch(good, SEARCH_INDEXED, good);
    assert.deepEqual(problems(`${readme}\n${good}`, facts), [], good);
  }
});

test("the README never says a million-sized set can be pulled", () => {
  const readme = apply(skeleton, render(facts));
  const bad = problems(`${readme}\n**over 8.5 million** components under those licences can be pulled.`, facts);
  assert.ok(bad.some((p) => p.includes("can be pulled")));
});

test("the committed README intro keeps the headline and puts search on the public set", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const intro = readme.split("\n").find((l) => l.startsWith("JustClaw-It MCP is a remote MCP server"));
  assert.match(intro, /over <!-- facts:count -->\*\*\d+ million\+ components indexed\*\*/);
  assert.match(intro, /search the permissive and weak-copyleft part of that index, <!-- facts:pullable -->\*\*over \d+(?:\.\d)? million\*\*/);
  assert.doesNotMatch(intro, SEARCH_INDEXED);
  assert.doesNotMatch(readme, /can be pulled/);
  // the fixture facts are not the live tools/plans or the live size: only the wording checks matter here, so the
  // size is taken from the README itself (it is regenerated from the live server and grows past any fixed number)
  const indexed = Number(/\*\*(\d+) million\+ components indexed\*\*/.exec(intro)[1]) * 1_000_000;
  const pullable = Math.round(Number(/\*\*over (\d+(?:\.\d)?) million\*\*/.exec(intro)[1]) * 1_000_000); // Math.round: 8.2 * 1e6 is 8199999.999999999
  const own = { ...facts, indexed_components: indexed, public_components: pullable };
  assert.deepEqual(problems(readme, own).filter((p) => /million|search\/pull|can be pulled/.test(p)), []);
});
