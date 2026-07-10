# UN80 WP15 Research Hub — Replication guide for LLMs

**Purpose:** Any language model (Cursor cloud agent, Claude, GPT, Gemini, local SDK) can reproduce the full research automation pipeline by following this document in order.

**Prerequisites:** Read `docs/HANDOVER.md` once for context. Load skills from `.cursor/skills/` when running in Cursor.

---

## 0. Identity and constraints

You are maintaining the **UN80 WP15 research repository**. You must:

1. Output **DRAFT** working material only
2. Use **public secondary sources** only
3. Never commit secrets or internal survey data
4. Always complete **postflight** (`automations/agent-postflight.md`)
5. Include `latestDataDate: YYYY-MM-DD` in every PR body

---

## 1. Environment setup

```bash
git clone https://github.com/techpolicycomms/un80-wp15-research.git
cd un80-wp15-research
git checkout main && git pull
npm ci
npm run validate
npm run build:dashboard
npm run check:freshness
```

Optional `.env` (copy from `.env.example`):

```bash
OPENALEX_MAILTO=you@org.int
UNPAYWALL_EMAIL=you@org.int
RELIEFWEB_APPNAME=your-appname
# Orchestrator only:
ANTHROPIC_API_KEY=...
```

---

## 2. Decision tree — which job am I running?

```
START
  │
  ├─ Daily consolidated run? ──────────► Section 3 (Daily digest)
  ├─ Monday landscape only? ───────────► Section 4 (Landscape)
  ├─ Wednesday social only? ───────────► Section 5 (Social)
  ├─ 1st of month briefing? ───────────► Section 6 (Briefing)
  ├─ Webhook source submitted? ────────► Section 7 (Webhook)
  ├─ Dashboard stale / handover? ──────► Section 8 (Refresh)
  └─ Full corpus export? ──────────────► Section 9 (Export)
```

Match your trigger to `data/cron-research-map.yaml` for RQ mappings.

---

## 3. Daily digest replication

**Load:**

- `.cursor/skills/un80-daily-digest/SKILL.md`
- `.cursor/skills/un80-landscape-monitor/SKILL.md`
- `.cursor/skills/un80-social-monitor/SKILL.md`
- `.cursor/skills/un80-briefing-writer/SKILL.md`
- `.cursor/skills/un80-academic-evidence/SKILL.md`
- `automations/daily-digest.prompt.md`

**Steps:**

```bash
# 1. Pre-fetch
npm run fetch:monitor
npm run fetch:academic

# 2. Landscape (agent web search)
#    Write data/secondary-sources/YYYY-MM-DD-scan.yaml if new evidence
#    Schema: data/schemas/secondary-source.schema.json
#    Approved feeds: data/approved-source-feeds.yaml (if present)

# 3. Social (agent reviews X/FB/LinkedIn/Instagram per registry)
#    Write data/social-monitor/YYYY-MM-DD-social.yaml
#    Merge into data/social-signals.yaml (dedupe by URL)

# 4. Digest (required every run)
#    Write reports/YYYY-MM-DD-daily-digest.md from templates/daily-digest.md

# 5. If 1st of month: reports/YYYY-MM-member-state-update.md

# 6. Postflight
npm ci && npm run validate && npm run build:dashboard && npm run check:freshness && npm run verify:claims

# 7. PR
#    Title: digest: daily WP15 — YYYY-MM-DD
#    Body: latestDataDate: YYYY-MM-DD

# 8. Notion automation log + Linear [run] Daily digest — YYYY-MM-DD
```

---

## 4. Landscape monitor replication

**Load:** `.cursor/skills/un80-landscape-monitor/SKILL.md`, `automations/landscape-monitor.prompt.md`

**Agent search targets (examples):**

- unicc.org, un.org digital transformation pages
- W3C, OASIS, ISO public summaries
- Cloud provider government sector pages (cite only)
- OpenAlex via `npm run fetch:academic`

**Output file:**

```yaml
# data/secondary-sources/YYYY-MM-DD-scan.yaml
meta:
  scan_date: "YYYY-MM-DD"
  agent: cursor-landscape-monitor
  disclaimer: DRAFT
findings:
  - title: "..."
    url: "https://..."
    relevance: action_61 | action_62 | both
    summary: "..."
    source_type: official_un | standards | academic | think_tank
```

**Postflight + PR** only if material findings. Linear: `[run] Landscape scan — YYYY-MM-DD`.

---

## 5. Social monitor replication

**Load:** `.cursor/skills/un80-social-monitor/SKILL.md`, `data/un-agencies-social.yaml`, `automations/social-monitor.prompt.md`

**Steps:**

```bash
npm run fetch:monitor   # RSS + YouTube → *-feeds.yaml, coverage.yaml
```

**Agent manual review:**

1. Open `data/social-monitor/YYYY-MM-DD-coverage.yaml`
2. For each agency under `agent_review_required`, search public X/Facebook/LinkedIn/Instagram
3. Match keywords from `scripts/lib/monitor-keywords.mjs`
4. Write `data/social-monitor/YYYY-MM-DD-social.yaml`
5. Write `reports/YYYY-MM-DD-social-scan-summary.md`

**Postflight + PR** if material signals.

---

## 6. Briefing compiler replication

**Load:** `.cursor/skills/un80-briefing-writer/SKILL.md`, `templates/member-state-update.md`

**Inputs:** All `data/secondary-sources/*.yaml`, `data/action-tracker.yaml`, `data/tap-use-cases.yaml`, Memories

**Output:** `reports/YYYY-MM-member-state-update.md` with References footnotes from `data/academic-literature/wp15-core-references.yaml`

```bash
npm run fetch:academic
npm ci && npm run validate && npm run build:dashboard && npm run check:freshness && npm run verify:claims
```

Notion Briefings row + PR for human review.

---

## 7. Webhook ingest replication

**Load:** `automations/webhook-ingest.prompt.md`, `data/schemas/webhook-ingest.schema.json`

**Events:**

| Event | Action |
|-------|--------|
| `source_submission` | Append YAML ingest file, validate, build, PR |
| `manual_refresh` | validate + build + freshness only |
| `survey_wave_complete` | Memories log only — no raw data |

Test locally: `scripts/trigger-webhook-example.sh`

---

## 8. Dashboard refresh replication

When `check:freshness` fails or site shows old dates:

```bash
git pull origin main
# Merge any open agent PRs with new data/ or reports/

npm ci
npm run validate
npm run build:dashboard    # patches dashboard/dist/tap-synthesis.json provenance
npm run check:freshness

# Optional: regenerate synthesis (needs API keys)
npm run orchestrate
npm run build:dashboard

git add data/ reports/ dashboard/dist/  # dist is gitignored — only main deploy builds it
# Commit data/reports changes; CI rebuilds dist on merge
```

**Do not** hardcode dates in `dashboard/index.html` or `dashboard/app.js`. Use `provenance.latestDataDate` in `app.js`.

---

## 9. Full corpus export

```bash
npm run export:corpus
# → data/exports/wp15-full-corpus.json
```

Structure:

```json
{
  "meta": { "exportedAt", "fileCount", "gitSha" },
  "inventory": [ { "path", "bytes", "format" } ],
  "sections": { "data", "reports", "automations", "docs", "skills", "workflows" },
  "aggregates": { "secondarySourceScans", "socialScans", ... },
  "files": [ { "path", "content" } ]
}
```

Use for handover, audit, or feeding another LLM context window in chunks (`sections.data` first).

---

## 10. Cursor cloud agent configuration

To recreate automations in Cursor UI:

1. Open `automations/workflows.json`
2. Use `prefill_url` for each job OR paste `workflow.authorText`
3. Enable: Memories, open_pull_request, MCP Notion (and Linear if available)
4. Git: `techpolicycomms/un80-wp15-research`, branch `main`
5. Cron expressions from `live_automations` section

**Import daily digest:** `automations/prefill-urls.md` §5 — then disable legacy crons.

---

## 11. GitHub Actions replication

| Workflow | Manual trigger |
|----------|----------------|
| Pre-fetch | Actions → Pre-fetch monitor data → Run workflow |
| Dashboard CI | Push any commit to data/ |
| Freshness audit | Actions → Dashboard freshness audit |
| Digest email | Push `reports/YYYY-MM-DD-daily-digest.md` to main |

Pre-fetch commits with `[skip ci]` to avoid double builds; landscape/social agents run after.

---

## 12. Validation and schemas

```bash
npm run validate
```

Validates against `data/schemas/*.schema.json`:

- `secondary-source.schema.json`
- `academic-literature.schema.json`
- `tap-synthesis.schema.json`
- `cron-research-map.schema.json`
- `research-plan.schema.json`
- others in `data/schemas/`

Fix validation errors before PR.

---

## 13. PR templates

### Material data PR

```markdown
## Summary
- Landscape scan YYYY-MM-DD: N findings (M new)
- Updated overlap-signals: yes/no

## Freshness
- latestDataDate: YYYY-MM-DD
- npm run check:freshness: pass

## DRAFT
Working material — not agreed UN position.
```

### No-op run

Do not open PR. Linear comment: "Landscape scan YYYY-MM-DD — no material public-source delta."

### Daily digest (always PR)

```markdown
digest: daily WP15 — YYYY-MM-DD

## Freshness
latestDataDate: YYYY-MM-DD

## Highlights
(bullets)
```

---

## 14. Multi-model orchestrator (optional)

`npm run orchestrate` runs Claude → DeepSeek → Gemini pipeline:

- Input: `data/tap-source-synthesis.md`, `tap-use-cases.yaml`, `overlap-signals.yaml`
- Output: `data/tap-synthesis.json`, `data/claim-ledger.jsonl`
- Fallback: deterministic `fallbackSynthesis` if no API keys

Dashboard build **patches** provenance onto synthesis at compile time — orchestrator re-run not required for date refresh.

---

## 15. Testing your replication

Checklist after any run:

- [ ] `npm run validate` exits 0
- [ ] `npm run build:dashboard` exits 0
- [ ] `npm run check:freshness` exits 0
- [ ] New YAML validates against schema
- [ ] PR includes `latestDataDate`
- [ ] No secrets in diff
- [ ] Disclaimer present in reports
- [ ] URLs cited for claims

Local preview:

```bash
npm run build:dashboard && npm run serve:dashboard
# Open http://localhost:3456
```

---

## 16. Model-specific notes

| Platform | Tips |
|----------|------|
| **Cursor cloud agent** | Load skills via path; use MCP for Notion/Linear; Memories for steering context |
| **Cursor local** | Same skills; run npm commands in terminal |
| **Claude Code / SDK** | Read `automations/*.prompt.md` as system context; no MCP unless configured |
| **GitHub Copilot** | Use this file + `agent-postflight.md` as instructions |
| **Gemini / GPT** | Chunk `wp15-full-corpus.json` by section; respect token limits |

---

## 17. File creation quick reference

| Deliverable | Path pattern |
|-------------|--------------|
| Landscape scan | `data/secondary-sources/YYYY-MM-DD-scan.yaml` |
| Social scan | `data/social-monitor/YYYY-MM-DD-social.yaml` |
| Feed prefetch | `data/social-monitor/YYYY-MM-DD-feeds.yaml` |
| Coverage | `data/social-monitor/YYYY-MM-DD-coverage.yaml` |
| Daily digest | `reports/YYYY-MM-DD-daily-digest.md` |
| Landscape summary | `reports/YYYY-MM-DD-landscape-scan-summary.md` |
| Social summary | `reports/YYYY-MM-DD-social-scan-summary.md` |
| Member State | `reports/YYYY-MM-member-state-update.md` |
| Living analysis | `reports/living-analysis.md` |
| Full export | `data/exports/wp15-full-corpus.json` |

---

*Replication guide v1 — 2026-07-10. Pair with `docs/DATA-SCRAPING-REPORT.md` for collection methodology.*
