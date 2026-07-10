#!/usr/bin/env node
/**
 * Fail CI or agent postflight when dashboard provenance lags repo data.
 *
 * Usage:
 *   npm run check:freshness
 *   node scripts/check-dashboard-freshness.mjs --strict
 *   node scripts/check-dashboard-freshness.mjs --max-age-days=14
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const distSynth = join(root, "dashboard/dist/tap-synthesis.json");

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const maxAgeDays = Number(
  (args.find((a) => a.startsWith("--max-age-days=")) ?? "--max-age-days=14").split("=")[1]
);

function listDatedFiles(dir, pattern) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => pattern.test(name))
    .map((name) => {
      const m = name.match(/(20\d{2}-\d{2}-\d{2})/);
      return m ? { path: join(dir, name), date: m[1] } : null;
    })
    .filter(Boolean);
}

function latestDate(dates) {
  return dates.filter(Boolean).sort().reverse()[0] ?? null;
}

function daysBetween(a, b) {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.floor(ms / (24 * 60 * 60 * 1000));
}

function readProvenance() {
  if (!existsSync(distSynth)) return null;
  try {
    const synth = JSON.parse(readFileSync(distSynth, "utf8"));
    return synth.provenance ?? null;
  } catch {
    return null;
  }
}

function scanHardcodedDates() {
  const issues = [];
  for (const rel of ["dashboard/index.html", "dashboard/app.js"]) {
    const path = join(root, rel);
    if (!existsSync(path)) continue;
    const text = readFileSync(path, "utf8");
    const bad = [...text.matchAll(/\b(2[0-9]{3}-\d{2}-\d{2})\s+refresh\b/gi)];
    for (const m of bad) {
      issues.push(`${rel}: hardcoded "${m[0]}" — use provenance.latestDataDate in app.js`);
    }
  }
  return issues;
}

function gitHead() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  } catch {
    return "unknown";
  }
}

const secondary = listDatedFiles(join(root, "data/secondary-sources"), /-scan\.yaml$/);
const social = listDatedFiles(join(root, "data/social-monitor"), /-social\.yaml$/);
const reports = listDatedFiles(join(root, "reports"), /\.md$/);

const latestScan = latestDate(secondary.map((f) => f.date));
const latestSocial = latestDate(social.map((f) => f.date));
const latestReport = latestDate(reports.map((f) => f.date));
const latestRepoData = latestDate([latestScan, latestSocial, latestReport]);

let provenance = readProvenance();
if (!provenance) {
  console.warn("WARN: dashboard/dist/tap-synthesis.json missing — run npm run build:dashboard first");
  if (strict) {
    console.error("FAIL: --strict requires built dashboard");
    process.exit(1);
  }
}

const dashboardDate = provenance?.latestDataDate ?? null;
const builtAt = provenance?.dashboardBuiltAt ?? null;

const errors = [];
const warnings = [];

if (latestRepoData && dashboardDate && dashboardDate < latestRepoData) {
  errors.push(
    `Dashboard latestDataDate (${dashboardDate}) is behind repo data (${latestRepoData}). Run npm run build:dashboard and merge to main.`
  );
}

if (latestRepoData) {
  const age = daysBetween(latestRepoData, new Date().toISOString().slice(0, 10));
  if (age > maxAgeDays) {
    warnings.push(
      `Latest public data is ${age} days old (${latestRepoData}); threshold is ${maxAgeDays} days. Schedule landscape/social agent or daily digest.`
    );
    if (strict) {
      errors.push(warnings[warnings.length - 1]);
    }
  }
}

for (const issue of scanHardcodedDates()) {
  errors.push(issue);
}

const summary = {
  checkedAt: new Date().toISOString(),
  gitHead: gitHead(),
  latestRepoData,
  latestScan,
  latestSocial,
  latestReport,
  dashboardLatestDataDate: dashboardDate,
  dashboardBuiltAt: builtAt,
  maxAgeDays,
  strict,
  ok: errors.length === 0,
};

console.log(JSON.stringify(summary, null, 2));

for (const w of warnings) console.warn(`WARN: ${w}`);
for (const e of errors) console.error(`FAIL: ${e}`);

if (errors.length) {
  console.error(
    "\nRemediation: npm run validate && npm run build:dashboard && npm run check:freshness\n" +
      "Agent PRs must include `latestDataDate: YYYY-MM-DD` in the body. Merge to main deploys GitHub Pages."
  );
  process.exit(1);
}

console.log("Freshness check passed.");
