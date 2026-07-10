# UN80 WP15 — Data collection and scraping report

**Purpose:** Document how every dataset in this repository is collected, transformed, and stored.  
**Audience:** Researchers, auditors, and LLMs replicating the pipeline.  
**Disclaimer:** All material is DRAFT from public secondary sources — not agreed UN position.

---

## Executive summary

| Data domain | Primary method | Automation | Output location |
|-------------|----------------|------------|-----------------|
| Landscape / secondary sources | LLM web search + curation | Cursor landscape agent (Mon) | `data/secondary-sources/` |
| Social / news signals | RSS + YouTube fetch + LLM social review | Pre-fetch GHA + social agent (Wed) | `data/social-monitor/`, `data/social-signals.yaml` |
| Academic literature | OpenAlex API + Unpaywall | `fetch-academic-evidence.mjs` | `data/academic-literature/` |
| Innovation jobs | ReliefWeb API | `collect-innovation-jobs.mjs` | `data/innovation-jobs.json` |
| TAP synthesis | Multi-model orchestrator + fallback | `orchestrate-synthesis.mjs` | `data/tap-synthesis.json` |
| Claims ledger | Orchestrator reconciliation | `orchestrate-synthesis.mjs` | `data/claim-ledger.jsonl` |
| ICT spend baseline | Manual curation | Human seed | `data/ict-spend-baseline.json` |
| Entities / overlap | Manual + agent updates | Landscape agent | `data/entities.yaml`, `data/overlap-signals.yaml` |
| Reports / briefings | LLM synthesis from repo data | Digest, briefing, scan agents | `reports/` |
| Webhook submissions | HTTP POST → agent | Webhook automation | `data/secondary-sources/*-ingest.yaml` |
| Dashboard | Static build from all above | `build-dashboard.mjs` + GHA | `dashboard/dist/` |
| Full corpus export | File walk + parse | `export-full-corpus.mjs` | `data/exports/wp15-full-corpus.json` |

---

## 1. Landscape / secondary source scans

### Method

**Hybrid: automated validation + agent web research.**

1. **Pre-fetch** (optional, Mon 05:30 UTC): `prefetch-monitor.yml` runs `npm run fetch:academic` so citation metadata is current before the landscape agent starts.
2. **Agent run** (Mon 06:00 UTC): Cursor cloud agent loads `un80-landscape-monitor` skill and searches approved public web sources using built-in web search (not bulk scraping).
3. **Human-equivalent curation:** Agent reads pages, extracts title, URL, summary, relevance tag (`action_61`, `action_62`, `both`).
4. **Structured write:** One YAML file per run.

### Approved source types

- UN ICC (unicc.org), official UN system pages
- Standards bodies (W3C, OASIS, ISO public summaries)
- Cloud provider government architecture pages (no uncited pricing)
- Think tanks and academic reports (link DOI when available)
- Peer-reviewed metadata via OpenAlex (not Sci-Hub)

### Script involvement

| Script | Role |
|--------|------|
| `validate-data.mjs` | Schema validation post-write |
| `build-dashboard.mjs` | Indexes scans for dashboard cards |
| `export-full-corpus.mjs` | Includes all scan YAML in corpus |

### Output schema

`data/schemas/secondary-source.schema.json` — fields include `meta.scan_date`, `findings[]` with `title`, `url`, `relevance`, `summary`, `source_type`.

### Historical coverage

Scans from `2026-04-01-seed.yaml` through `2026-07-06-scan.yaml` (and `2026-06-29-scan.yaml`) as of July 2026 branch.

### Limitations

- Agent may miss sources not surfaced by search
- No paywalled content without license
- Duplicate URLs across runs possible — cross-reference manually

---

## 2. Social and news monitoring

### Method — Layer A: Automated RSS/YouTube

**Script:** `scripts/fetch-public-feeds.mjs`  
**Invoked by:** `npm run fetch:feeds` or `npm run fetch:monitor`

**Process:**

1. Load registry `data/un-agencies-social.yaml` (agency handles, feed URLs, relevance).
2. For each system feed and agency feed:
   - HTTP GET via `scripts/lib/rss-fetch.mjs`
   - Parse RSS/Atom XML
   - Take up to 8 items per feed
3. Keyword match via `scripts/lib/monitor-keywords.mjs` (tiers: high/medium/low).
4. Score signal priority and Action 61/62 relevance.
5. Write `data/social-monitor/YYYY-MM-DD-feeds.yaml`.
6. Merge new signals into `data/social-signals.yaml` (dedupe by URL).

**Feeds monitored (examples):**

- UN News, ReliefWeb UN, UN Global Pulse
- Agency blogs (UNICC), WHO news RSS
- YouTube channel RSS where configured

**Typical health:** ~4/12 feeds OK in some runs — documented in `*-coverage.yaml`.

### Method — Layer B: Agent social review

**Agent:** Cursor social monitor (Wed 07:00 UTC)  
**Platforms:** X, Facebook, LinkedIn, Instagram (public official accounts only)

**Process:**

1. `npm run fetch:monitor` produces coverage report listing `agent_review_required` agencies.
2. Agent uses web search / platform public pages to find recent posts (not API bulk scrape — respects ToS).
3. Manual-style review for WP15 keywords.
4. Write `data/social-monitor/YYYY-MM-DD-social.yaml` combining automated + reviewed signals.
5. Summary in `reports/YYYY-MM-DD-social-scan-summary.md`.

### Method — Layer C: YouTube-specific

**Script:** `scripts/fetch-youtube-social.mjs` (also called from feed pipeline)  
**Input:** YouTube RSS URLs in agency registry  
**Output:** Included in feeds YAML and social signals

### Coverage reporting

**Script:** `scripts/check-monitor-coverage.mjs`  
**Output:** `data/social-monitor/YYYY-MM-DD-coverage.yaml` — per-feed status, errors, agent review queue.

### Pre-fetch schedule

`.github/workflows/prefetch-monitor.yml`:

- Mon 05:30 UTC (before landscape)
- Wed 06:30 UTC (before social)
- Auto-commits changes to `main` with `[skip ci]`

---

## 3. Academic literature

### Method

**Script:** `scripts/fetch-academic-evidence.mjs`  
**APIs:** OpenAlex (works search + DOI lookup), Unpaywall (optional OA links)

**Process:**

1. Load curated `data/academic-literature/wp15-core-references.yaml`.
2. Load search queries from `data/academic-literature/search-queries.yaml`.
3. **Enrich mode:** For each DOI, fetch OpenAlex work metadata (citations, journal, OA status).
4. **Discovery mode:** Run configured searches; filter with `isRelevantWork()`; append new DOIs to dated discovery file.
5. Unpaywall enrichment when `UNPAYWALL_EMAIL` set.
6. Write `data/academic-literature/YYYY-MM-DD-discovery.yaml`.

**Explicitly excluded:** Sci-Hub, unauthorized full-text.

### Usage in reports

Agents load `.cursor/skills/un80-academic-evidence/SKILL.md` for footnote format. Tier A citations from core references only for analytical claims.

### Library

`scripts/lib/openalex.mjs` — `fetchWorkByDoi`, `searchWorks`, `workToReference`, `enrichWithUnpaywall`.

---

## 4. Innovation jobs dataset

### Method

**Script:** `scripts/collect-innovation-jobs.mjs`  
**API:** ReliefWeb Jobs API v2 (https://apidoc.reliefweb.int)

**Process:**

1. Requires `RELIEFWEB_APPNAME` in `.env` (free registration).
2. Query: full-text "innovation" in title/body, `date.created` from 2020-01-01.
3. Filter to UN-system source shortnames (WFP, UNICEF, UNDP, ITU, etc.).
4. Classify role family via regex rules in script.
5. Write `data/innovation-jobs.json`.

**Without appname:** Script exits cleanly; preserves existing curated starter dataset.

### Dashboard use

Orchestrator reads jobs dataset for `innovationJobs` block in `tap-synthesis.json` (counts by source, role, geography).

---

## 5. TAP synthesis and claim ledger

### Method

**Script:** `scripts/orchestrate-synthesis.mjs`

**Pipeline:**

| Stage | Provider | Output |
|-------|----------|--------|
| 1 | Claude API / CLI | Refined 15-RQ synthesis JSON |
| 2 | DeepSeek | Per-RQ atomic claims |
| 3 | Gemini | Claim safety scores |
| Reconcile | Local | Merged claim ledger |

**Inputs:**

- `data/tap-source-synthesis.md` (curated markdown)
- `data/tap-use-cases.yaml`, `data/overlap-signals.yaml`, `data/action-tracker.yaml`
- `data/innovation-jobs.json` (numeric figures preserved exactly)

**Outputs:**

- `data/tap-synthesis.json` — dashboard data model
- `data/claim-ledger.jsonl` — one JSON object per claim
- `data/orchestration-runs/<timestamp>/` — raw provider responses

**Fallback:** If no API keys, uses `fallbackSynthesis` deterministic object (schema-valid).

### Build-time patch

`build-dashboard.mjs` → `patchTapSynthesisForDist()`:

- Sets `provenance.latestDataDate` from latest scan/social/report
- Injects `cronJobs`, `rqCronFeed`, `researchPlan` from YAML
- Writes patched JSON to `dashboard/dist/tap-synthesis.json`

This decouples **orchestrator run date** from **dashboard freshness display**.

---

## 6. Manually curated seed data

| File | Origin | Update cadence |
|------|--------|----------------|
| `data/ict-spend-baseline.json` | Public reports synthesis | Manual / quarterly |
| `data/entities.yaml` | UN system entity map | Agent + manual |
| `data/overlap-signals.yaml` | Landscape agent when overlap evident | Weekly |
| `data/action-tracker.yaml` | WP15 action tracking | Manual |
| `data/tap-use-cases.yaml` | TAP case seeds | Manual + agent |
| `data/research-plan.yaml` | StS 2.0 research plan | Stable reference |
| `data/cron-research-map.yaml` | Automation → RQ mapping | On workflow change |
| `data/tap-source-synthesis.md` | Long-form curated synthesis | Periodic human edit |

---

## 7. Reports and generated prose

| Report type | Generator | Template |
|-------------|-----------|----------|
| Daily digest | Daily digest agent | `templates/daily-digest.md` |
| Landscape summary | Landscape agent | `templates/landscape-scan-summary.md` |
| Social summary | Social agent | (inline in prompt) |
| Member State update | Briefing compiler | `templates/member-state-update.md` |
| Living analysis | Multiple agents roll-forward | `reports/living-analysis.md` |
| Claim verification | `prepare-claim-verification.mjs` | `reports/verification/` |

**Claim verification:** `npm run verify:claims` extracts factual claims from latest report for human/GPTZero review per `docs/ACADEMIC-RIGOUR.md`.

---

## 8. Webhook ingest

### Method

HTTP POST to Cursor webhook automation (`132e3dc9-f9c7-4b80-97e0-8ad28449282a`).

**Events:**

```json
{ "event": "source_submission", "payload": { "title", "url", "topic", "relevance", "summary", "submitted_by" } }
```

Agent validates against `data/schemas/webhook-ingest.schema.json`, appends ingest YAML, runs postflight, opens PR.

**Security:** Bearer token in Cursor UI; rotate per `docs/WEBHOOK-KEY-ROTATION.md`.

---

## 9. Dashboard build and deploy

### Method

**Script:** `scripts/build-dashboard.mjs`

**Collects:**

- All `data/secondary-sources/*.yaml` → finding counts, dates
- All `data/social-monitor/*-social.yaml` → signal counts
- `data/academic-literature/*` → reference counts
- `reports/*.md` → categorized report index
- Git history → recent commits (if available)
- Copies `reports/` to `dashboard/dist/reports/`
- Patches `tap-synthesis.json` provenance

**Deploy:** `.github/workflows/dashboard.yml` on push to `main` → GitHub Pages.

**Freshness gate:** `npm run check:freshness` in CI — fails if `latestDataDate` in dist lags repo file dates.

---

## 10. Full corpus JSON export

### Method

**Script:** `scripts/export-full-corpus.mjs`  
**Command:** `npm run export:corpus`

**Walks:**

- `data/`, `reports/`, `automations/`, `templates/`, `docs/`
- `.cursor/skills/`, `.github/workflows/`

**Parses:**

- `.json` → JSON
- `.yaml` / `.yml` → parsed object
- `.jsonl` → array of records
- `.md`, `.html`, prompts → full text

**Output structure:**

```json
{
  "meta": { "exportedAt", "fileCount", "totalBytes", "gitSha" },
  "inventory": [ ... ],
  "sections": { "data", "reports", ... },
  "aggregates": { "secondarySourceScans", "socialScans", "claimLedgerRecords" },
  "files": [ { "path", "format", "content" } ]
}
```

**Use cases:** LLM handover, audit trail, offline backup, external analysis.

---

## 11. Data flow diagram

```mermaid
flowchart LR
  subgraph external [External public sources]
    WEB[Web pages]
    RSS[RSS feeds]
    YT[YouTube RSS]
    OA[OpenAlex API]
    RW[ReliefWeb API]
    WH[Webhook submissions]
  end

  subgraph scripts [Node scripts]
    FF[fetch-public-feeds.mjs]
    FA[fetch-academic-evidence.mjs]
    CJ[collect-innovation-jobs.mjs]
    OR[orchestrate-synthesis.mjs]
    BD[build-dashboard.mjs]
    EX[export-full-corpus.mjs]
  end

  subgraph agents [Cursor agents]
    LA[Landscape]
    SO[Social]
    BR[Briefing]
    DG[Digest]
  end

  WEB --> LA
  LA --> DS[(secondary-sources/)]
  WH --> DS
  RSS --> FF
  YT --> FF
  FF --> SM[(social-monitor/)]
  SO --> SM
  SO --> SS[(social-signals.yaml)]
  OA --> FA
  FA --> AL[(academic-literature/)]
  RW --> CJ
  CJ --> IJ[(innovation-jobs.json)]
  DS --> OR
  AL --> OR
  IJ --> OR
  OR --> TS[(tap-synthesis.json)]
  DS --> BD
  SM --> BD
  AL --> BD
  TS --> BD
  RP[(reports/)] --> BD
  BD --> DIST[dashboard/dist/]
  DS --> EX
  SM --> EX
  RP --> EX
  EX --> CORPUS[(wp15-full-corpus.json)]
```

---

## 12. Collection ethics and compliance

| Rule | Implementation |
|------|----------------|
| Public data only | Skills + prompts enforce; no internal survey raw data |
| No Sci-Hub | Documented in academic skill; OpenAlex + DOI links only |
| Platform ToS | RSS preferred; social agents do limited public review not bulk scrape |
| Rate limiting | `sleep(120)` between OpenAlex calls; feed fetch sequential |
| DRAFT labelling | Every YAML `meta.disclaimer` and report header |
| Secrets | `.env` gitignored; GHA secrets for SMTP only |

---

## 13. Known gaps and failure modes

| Gap | Mitigation |
|-----|------------|
| X/Meta API not licensed | Agent web review + note limitations in coverage YAML |
| ReliefWeb without appname | Curated `innovation-jobs.json` preserved |
| Orchestrator API down | `fallbackSynthesis` + build-time provenance patch |
| Agent PRs not merged | `check:freshness` CI fails; weekly audit workflow |
| Feed HTTP errors | Logged per-feed in coverage YAML; run continues |
| Duplicate signals | URL dedupe in `social-signals.yaml` |

---

## 14. File inventory (July 2026 branch)

Approximate counts:

- **Secondary source scans:** 14 YAML files (Apr–Jul 2026)
- **Social monitor artifacts:** 30+ YAML files (feeds, social, coverage per run)
- **Academic:** 4 discovery files + core references + search queries
- **Reports:** 40+ markdown/HTML files
- **Schemas:** 9 JSON Schema files

Exact inventory: `data/exports/wp15-full-corpus.json` → `inventory` array.

---

## 15. Refresh commands by data type

```bash
# Social/news RSS
npm run fetch:monitor

# Academic citations
npm run fetch:academic

# Innovation jobs (needs RELIEFWEB_APPNAME)
npm run collect:jobs

# Full synthesis (needs LLM API keys)
npm run orchestrate

# Dashboard + freshness
npm run refresh:publish

# Everything for audit
npm run export:corpus
```

---

*Data scraping report v1 — 2026-07-10. Methodology reflects public secondary collection only.*
