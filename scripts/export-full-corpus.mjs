#!/usr/bin/env node
/**
 * Export every saved/generated artifact into one JSON corpus for handover and LLM replay.
 *
 * Usage:
 *   npm run export:corpus
 *   node scripts/export-full-corpus.mjs --out data/exports/wp15-full-corpus.json
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import yaml from "yaml";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const outArg = process.argv.find((a) => a.startsWith("--out="));
const outPath = outArg
  ? join(root, outArg.split("=")[1])
  : join(root, "data/exports/wp15-full-corpus.json");

const TEXT_EXT = new Set([".md", ".html", ".txt", ".jsonl", ".prompt.md"]);
const SKIP_DIRS = new Set(["node_modules", ".git", "dashboard/dist"]);

function gitMeta() {
  try {
    return {
      branch: execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
        cwd: root,
        encoding: "utf8",
      }).trim(),
      sha: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
      shortSha: execFileSync("git", ["rev-parse", "--short", "HEAD"], {
        cwd: root,
        encoding: "utf8",
      }).trim(),
    };
  } catch {
    return { branch: null, sha: null, shortSha: null };
  }
}

function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, acc);
    else acc.push(path);
  }
  return acc;
}

function parseFile(absPath) {
  const rel = relative(root, absPath);
  const ext = extname(absPath).toLowerCase();
  const stat = statSync(absPath);
  const base = { path: rel, bytes: stat.size, modifiedAt: stat.mtime.toISOString() };

  if (ext === ".json") {
    try {
      return { ...base, format: "json", content: JSON.parse(readFileSync(absPath, "utf8")) };
    } catch {
      return { ...base, format: "json", parseError: true, content: readFileSync(absPath, "utf8") };
    }
  }
  if (ext === ".yaml" || ext === ".yml") {
    try {
      return { ...base, format: "yaml", content: yaml.parse(readFileSync(absPath, "utf8")) };
    } catch {
      return { ...base, format: "yaml", parseError: true, content: readFileSync(absPath, "utf8") };
    }
  }
  if (ext === ".jsonl") {
    const lines = readFileSync(absPath, "utf8")
      .split("\n")
      .filter((l) => l.trim());
    const records = [];
    for (const line of lines) {
      try {
        records.push(JSON.parse(line));
      } catch {
        records.push({ _raw: line });
      }
    }
    return { ...base, format: "jsonl", recordCount: records.length, content: records };
  }
  if (TEXT_EXT.has(ext) || rel.startsWith("reports/") || rel.startsWith("automations/")) {
    return { ...base, format: "text", content: readFileSync(absPath, "utf8") };
  }
  return { ...base, format: "binary", content: null, note: "binary or unsupported — omitted" };
}

function groupByPrefix(files, prefix) {
  return files.filter((f) => f.path.startsWith(prefix));
}

const includeRoots = [
  "data",
  "reports",
  "automations",
  "templates",
  "docs",
  ".cursor/skills",
  ".github/workflows",
];

const allPaths = [];
for (const r of includeRoots) {
  walk(join(root, r), allPaths);
}
allPaths.sort();

const parsed = allPaths.map(parseFile);

const corpus = {
  meta: {
    title: "UN80 WP15 Research Hub — full corpus export",
    exportedAt: new Date().toISOString(),
    repository: "techpolicycomms/un80-wp15-research",
    disclaimer: "DRAFT working material — not agreed UN position. Public secondary sources only.",
    ...gitMeta(),
    fileCount: parsed.length,
    totalBytes: parsed.reduce((n, f) => n + (f.bytes ?? 0), 0),
    exportScript: "scripts/export-full-corpus.mjs",
  },
  inventory: parsed.map(({ path, bytes, modifiedAt, format }) => ({
    path,
    bytes,
    modifiedAt,
    format,
  })),
  sections: {
    data: groupByPrefix(parsed, "data/"),
    reports: groupByPrefix(parsed, "reports/"),
    automations: groupByPrefix(parsed, "automations/"),
    templates: groupByPrefix(parsed, "templates/"),
    docs: groupByPrefix(parsed, "docs/"),
    skills: parsed.filter((f) => f.path.startsWith(".cursor/skills/")),
    workflows: groupByPrefix(parsed, ".github/workflows/"),
  },
  aggregates: {
    secondarySourceScans: parsed
      .filter((f) => f.path.startsWith("data/secondary-sources/") && f.path.endsWith("-scan.yaml"))
      .map((f) => ({ path: f.path, findings: f.content?.findings?.length ?? f.content?.sources?.length })),
    socialScans: parsed
      .filter((f) => f.path.startsWith("data/social-monitor/") && f.path.endsWith("-social.yaml"))
      .map((f) => ({ path: f.path, signals: f.content?.signals?.length ?? f.content?.meta?.signal_count })),
    academicFiles: parsed.filter((f) => f.path.startsWith("data/academic-literature/")),
    claimLedgerRecords:
      parsed.find((f) => f.path === "data/claim-ledger.jsonl")?.recordCount ?? 0,
  },
  files: parsed,
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(corpus, null, 2));
console.log(`Exported ${parsed.length} files (${corpus.meta.totalBytes} bytes) → ${relative(root, outPath)}`);
