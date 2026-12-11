#!/usr/bin/env node
// Generates the README's live sections from the server: https://justclaw.it.com/facts.json
// (the tools any caller can see with their access and credit cost, the plans and prices, the categories,
// the library size). Nothing in those sections is typed by hand.
//
// Library size, two wordings (2026-12-06): the general size is the INDEXED total rounded down to whole millions
// ("10 million+ components indexed", facts.indexed_components), only ever as what is INDEXED; where the README
// says what an agent searches or pulls, the public count ("over 8.5 million", facts.public_components, floored to
// a tenth): production search covers only the permissive and weak-copyleft set. Never "10 million" for that set,
// and never "can be pulled" for it (some of those components have no source stored). When the server has no number (cold cache, or a server that predates indexed_components)
// the README keeps what it has.
//
//   node scripts/sync-readme.mjs           report what would change
//   node scripts/sync-readme.mjs --write   rewrite the sections in README.md
//   node scripts/sync-readme.mjs --check   exit 1 when the README's tools, plans or categories differ
//                                          from the server, or its count is above the live one.
//                                          A network failure is reported and skipped (not a mismatch).
// Sections sit between <!-- facts:NAME --> and <!-- /facts:NAME --> markers.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const FACTS_URL = process.env.JUSTCLAW_FACTS_URL || "https://justclaw.it.com/facts.json";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readmePath = join(root, "README.md");
// "search 10 million+ components", "reuse code from 10 million+": search/pull/find/reuse wording followed (within a few
// words, no other number or "index" in between) by an "N million+" figure, which is only ever the indexed size.
export const SEARCH_INDEXED = /\b(?:search(?:es|ing)?|pull(?:s|ing)?|find(?:s|ing)?|reuse)\b(?:\s+(?![^\s]*\d)(?!index)[^\s.;:!?()<>]+){0,5}?\s+\*{0,2}\d+(?:\.\d+)?\s*million\+/i;
const SECTIONS = ["count", "pullable", "tools", "categories", "plans"];

export function floorLabel(count) {
  const tenths = Math.floor(count / 100_000);
  const whole = Math.floor(tenths / 10);
  const fraction = tenths % 10;
  return fraction === 0 ? String(whole) : `${whole}.${fraction}`;
}

// Tools a caller cannot use (invite-only previews, switched off) are not listed, whatever an older server
// still reports: the README names only tools anyone can call.
const HIDDEN_ACCESS = ["invite", "off"];
export function visibleTools(facts) {
  return facts.tools.filter((t) => !HIDDEN_ACCESS.includes(t.access));
}

const ACCESS = {
  free: (t) => (t.key === "optional" ? "Free, no key needed" : "Free key"),
  pro: () => "Pro and Team",
};

export function millionsFloor(count) {
  return Math.floor(count / 1_000_000);
}

function cell(text) {
  return String(text ?? "").replaceAll("|", "\\|").replaceAll("\n", " ").trim();
}

// The licence report is advertised as get_license_report; the old name licence_report is still accepted (an
// older server, or a client that has not re-listed tools). Either name costs the same: the row shows the server's note.
export const LICENSE_REPORT_NAMES = ["get_license_report", "licence_report"];

function credits(t) {
  if (LICENSE_REPORT_NAMES.includes(t.name)) return cell(t.note);
  return t.credits === 0 ? "0" : `${t.credits}${t.name === "get_component" ? " per pull" : ""}`;
}

export function render(facts) {
  const out = {};
  // General size: the indexed total, rounded down so the "+" stays true. Null (keep the README's) while the
  // server has no number.
  out.count = facts.indexed_components >= 1_000_000 ? `**${millionsFloor(facts.indexed_components)} million+ components indexed**` : null;
  // What search covers: the permissive/weak-copyleft count, never the indexed total.
  out.pullable = facts.public_components ? `**over ${floorLabel(facts.public_components)} million**` : null;
  const shown = visibleTools(facts);
  const rows = shown.map(
    (t) => `| \`${t.name}\` | ${cell(t.summary)} | ${(ACCESS[t.access] || (() => cell(t.access)))(t)} | ${credits(t)} |`,
  );
  out.tools = [
    `${shown.length} tools. Read live from the server.`,
    "",
    "| Tool | What it does | Who can call it | Credits |",
    "| --- | --- | --- | --- |",
    ...rows,
    "",
    `\`search_components\` hides results whose 0-10 quality score is below ${facts.search_default_quality_floor} by default (unscored results are kept). Pass a lower \`quality_floor\` (2, or 0 for everything) when a niche query needs more results.`,
  ].join("\n");
  out.categories = `Categories (the values \`category\` accepts): ${facts.categories.map((c) => `\`${c}\``).join(", ")}.`;
  const plan = (p) =>
    p.id === "free"
      ? `| ${p.name} | $0 | ${p.credits} pulls a week${p.signup_bonus ? `, plus ${p.signup_bonus} bonus pulls in your first month` : ""}. No card. |`
      : `| ${p.name} | $${p.price_usd_month}/month | ${p.credits.toLocaleString("en-US")} pulls a month |`;
  out.plans = ["| Plan | Price | Credits |", "| --- | --- | --- |", ...facts.plans.map(plan)].join("\n");
  return out;
}

const marker = (name) => new RegExp(`(<!-- facts:${name} -->)([\\s\\S]*?)(<!-- /facts:${name} -->)`);

export function section(readme, name) {
  const m = String(readme).match(marker(name));
  return m ? m[2] : null;
}

export function apply(readme, rendered) {
  let text = readme;
  for (const name of SECTIONS) {
    if (rendered[name] == null) continue;
    if (!marker(name).test(text)) throw new Error(`README has no facts:${name} section`);
    const inline = name === "count" || name === "pullable";
    text = text.replace(marker(name), (_m, a, _b, c) => (inline ? `${a}${rendered[name]}${c}` : `${a}\n${rendered[name]}\n${c}`));
  }
  return text;
}

export function toolNames(readme) {
  const body = section(readme, "tools") || "";
  return [...body.matchAll(/^\| `([a-z0-9_]+)` \|/gm)].map((m) => m[1]);
}

// Differences that fail --check. The count may lag (it only grows), so only "README above live" fails.
export function problems(readme, facts) {
  const out = [];
  const have = toolNames(readme);
  const want = visibleTools(facts).map((t) => t.name);
  const missing = want.filter((n) => !have.includes(n));
  const extra = have.filter((n) => !want.includes(n));
  if (missing.length) out.push(`README tool list is missing: ${missing.join(", ")}`);
  if (extra.length) out.push(`README lists tools the server does not have: ${extra.join(", ")}`);
  const r = render(facts);
  for (const name of ["tools", "categories", "plans"]) {
    if ((section(readme, name) || "").trim() !== r[name].trim() && !(name === "tools" && (missing.length || extra.length)))
      out.push(`README facts:${name} section differs from ${FACTS_URL} (run: node scripts/sync-readme.mjs --write)`);
  }
  // No tool the server hides from callers may be named anywhere in the README.
  for (const t of facts.tools.filter((x) => HIDDEN_ACCESS.includes(x.access)))
    if (new RegExp(`\\b${t.name}\\b`).test(readme)) out.push(`README names a tool that is not public: ${t.name}`);
  // Library size. Both figures may lag (they only grow); only a README ABOVE the live number fails.
  const g = (section(readme, "count") || "").match(/(\d+) million\+ components indexed/);
  if (!g) out.push("README facts:count section has no 'N million+ components indexed'");
  else if (facts.indexed_components && Number(g[1]) > millionsFloor(facts.indexed_components))
    out.push(`README says ${g[1]} million+ indexed, the live indexed total floors to ${millionsFloor(facts.indexed_components)}`);
  const m = (section(readme, "pullable") || "").match(/over (\d+(?:\.\d+)?) million/);
  if (!m) out.push("README facts:pullable section has no 'over N million'");
  else if (facts.public_components && Number(m[1]) > Number(floorLabel(facts.public_components)))
    out.push(`README says search covers over ${m[1]} million, the live public count floors to ${floorLabel(facts.public_components)}`);
  // Wording, outside and inside the markers: the indexed size ("N million+") is never what an agent searches or pulls,
  // and the public count is never "can be pulled".
  const flat = readme.replace(/<!--.*?-->/g, " ");
  const bad = flat.match(SEARCH_INDEXED);
  if (bad) out.push(`README attaches the indexed size to search/pull wording: "${bad[0].replace(/\s+/g, " ")}" (search covers the public count only)`);
  const pulled = flat.match(/\bmillion\b[^.\n]{0,60}\bcan be pulled\b/i);
  if (pulled) out.push(`README says a million-sized set "can be pulled": ${pulled[0]} (say they are under permissive or weak-copyleft licences)`);
  return out;
}

async function fetchFacts() {
  const response = await fetch(FACTS_URL, { signal: AbortSignal.timeout(20_000), headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(`${FACTS_URL} returned ${response.status}`);
  const facts = await response.json();
  if (!Array.isArray(facts.tools) || !facts.tools.length || !Array.isArray(facts.plans)) throw new Error("facts.json has no tools/plans");
  return facts;
}

async function main() {
  const write = process.argv.includes("--write");
  const check = process.argv.includes("--check");
  const readme = readFileSync(readmePath, "utf8");
  let facts;
  try {
    facts = await fetchFacts();
  } catch (error) {
    console.error(`sync-readme: ${error.message}`);
    if (write) process.exit(1);
    console.log("sync-readme: skipped (server not reachable; this is not a mismatch)");
    return;
  }
  if (write) {
    const next = apply(readme, render(facts));
    if (next === readme) return console.log("sync-readme: README already matches the server");
    writeFileSync(readmePath, next);
    return console.log("sync-readme: README updated from the server");
  }
  const found = problems(readme, facts);
  if (!found.length) return console.log(`sync-readme: ok (${visibleTools(facts).length} tools, ${facts.plans.length} plans)`);
  for (const p of found) console.error(`sync-readme: ${p}`);
  if (check) process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
