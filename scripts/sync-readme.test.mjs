import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { apply, floorLabel, problems, render, toolNames } from "./sync-readme.mjs";

const facts = {
  tool_count: 3,
  tools: [
    { name: "search_components", summary: "Search.", access: "free", key: "optional", credits: 0 },
    { name: "get_component", summary: "Pull | one.", access: "free", key: "required", credits: 1 },
    { name: "build_app", summary: "Build.", access: "invite", key: "required", credits: 25 },
  ],
  categories: ["ai", "pos", "crm", "voice"],
  plans: [
    { id: "free", name: "Free", price_usd_month: 0, credits: 15, signup_bonus: 15 },
    { id: "solo", name: "Solo", price_usd_month: 9, credits: 500 },
  ],
  public_components: 7652326,
  search_default_quality_floor: 6,
};
const skeleton = [
  "search <!-- facts:count -->**over 6.1 million**<!-- /facts:count --> real",
  "<!-- facts:tools -->\n<!-- /facts:tools -->",
  "<!-- facts:categories -->\n<!-- /facts:categories -->",
  "<!-- facts:plans -->\n<!-- /facts:plans -->",
].join("\n\n");

test("rounds down to a tenth of a million", () => {
  assert.equal(floorLabel(7652326), "7.6");
  assert.equal(floorLabel(6000000), "6");
});

test("generated README matches the facts and passes the check", () => {
  const readme = apply(skeleton, render(facts));
  assert.deepEqual(toolNames(readme), ["search_components", "get_component", "build_app"]);
  assert.match(readme, /\*\*over 7\.6 million\*\*/);
  assert.match(readme, /\| Solo \| \$9\/month \| 500 pulls a month \|/);
  assert.match(readme, /`pos`, `crm`, `voice`/);
  assert.match(readme, /Pull \\\| one\./);
  assert.deepEqual(problems(readme, facts), []);
  assert.equal(apply(readme, render(facts)), readme); // idempotent
});

test("check fails when the server has a tool the README does not list", () => {
  const readme = apply(skeleton, render(facts));
  const more = { ...facts, tool_count: 4, tools: [...facts.tools, { name: "adapt_component", summary: "Adapt.", access: "invite", key: "required", credits: 3 }] };
  assert.ok(problems(readme, more).some((p) => p.includes("missing: adapt_component")));
  const fewer = { ...facts, tool_count: 2, tools: facts.tools.slice(0, 2) };
  assert.ok(problems(readme, fewer).some((p) => p.includes("does not have: build_app")));
});

test("check fails on a stale price or a count above the live one", () => {
  const readme = apply(skeleton, render(facts));
  const pricier = { ...facts, plans: [facts.plans[0], { ...facts.plans[1], price_usd_month: 10 }] };
  assert.ok(problems(readme, pricier).some((p) => p.includes("facts:plans")));
  const smaller = { ...facts, public_components: 5_000_000 };
  assert.ok(problems(readme, smaller).some((p) => p.includes("above") || p.includes("floors to")));
});

test("a cold count on the server keeps the README's count", () => {
  const readme = apply(skeleton, render(facts));
  assert.equal(apply(readme, render({ ...facts, public_components: null })), readme);
});

test("the committed README has every section", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  for (const name of ["count", "tools", "categories", "plans"]) assert.match(readme, new RegExp(`<!-- facts:${name} -->`));
  assert.ok(toolNames(readme).length >= 10);
});
