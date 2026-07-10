# UN80 WP15 Research Hub — Operator handover

**Audience:** Human operators, Cursor cloud agents, and any LLM continuing this work.  
**Repository:** https://github.com/techpolicycomms/un80-wp15-research  
**Live dashboard:** https://techpolicycomms.github.io/un80-wp15-research/  
**Status:** DRAFT working material — not agreed UN position.

---

## 1. What this system does

The UN80 WP15 Research Hub automates collection and synthesis of **public secondary evidence** for:

- **Action 61** — UN ICT consolidation, shared services, ICC, cloud/network/office overlap
- **Action 62** — Technology Acceleration Platform (TAP), digital ID, innovation pipelines, expertise platforms

Outputs land in Git (`data/`, `reports/`), a static **TAP synthesis dashboard** (GitHub Pages), Notion databases, and Linear issues. Cursor **cloud agents** are the primary execution engine; GitHub Actions validate, pre-fetch, deploy, and email.

---

## 2. Architecture (one screen)

```mermaid
flowchart TB
  subgraph triggers [Schedules]
    PF[Pre-fetch GHA Mon/Wed]
    LM[Landscape agent Mon]
    SM[Social agent Wed]
    BC[Briefing 1st]
    DD[Daily digest daily - disabled]
  end

  subgraph repo [Git repository]
    DATA[data/ YAML JSON]
    RPT[reports/ markdown]
    BUILD[build-dashboard.mjs]
    DIST[dashboard/dist/]
  end

  subgraph publish [Publication]
    CI[dashboard.yml CI]
    PAGES[GitHub Pages]
    EMAIL[daily-digest-email.yml]
  end

  PF --> DATA
  LM --> DATA
  LM --> RPT
  SM --> DATA
  SM --> RPT
  BC --> RPT
  DD --> RPT
  DATA --> BUILD
  RPT --> BUILD
  BUILD --> DIST
  CI --> DIST
  DIST --> PAGES
  RPT --> EMAIL
```

---

## 3. Why the dashboard went stale (June–July 2026)

| Failure mode | Root cause | Fix (this branch) |
|--------------|------------|-------------------|
| Site showed "23 June" | `data/tap-synthesis.json` orchestrator date frozen; hardcoded HTML copy | `patchTapSynthesisForDist()` in `build-dashboard.mjs` sets `provenance.latestDataDate` from latest scan/social/report |
| July agent output invisible | PRs #28–#32 open, not merged to `main` | Merge agent PRs; postflight requires merge for Pages |
| Agents skipped rebuild | Prompts said validate but not always `build:dashboard` | `automations/agent-postflight.md` + `npm run check:freshness` in CI |
| Pre-fetch missing on main | `prefetch-monitor.yml` only on feature branches | Added to `.github/workflows/` |
| Daily digest email failed | Heredoc `EOF` delimiter bug in GHA | `html_body_file` + `--html-out` in `build-digest-email.mjs` |

**Rule:** Open PRs do **not** update the public dashboard. Only merges to `main` trigger Pages deploy.

---

## 4. Live automations (Cursor)

Registry: `automations/workflows.json` · Schedule map: `data/cron-research-map.yaml`

| Job | Cron (UTC) | Automation ID | Enabled |
|-----|------------|---------------|---------|
| Landscape monitor | `0 6 * * 1` | `9267c6a1-fd79-4d72-81ca-6415647ab198` | Yes |
| Social monitor | `0 7 * * 3` | `7b162585-6d97-4e1c-8476-6f2548b9315c` | Yes |
| Briefing compiler | `0 8 1 * *` | `50fd2872-5154-49ee-a71f-31c3ffc0a058` | Yes |
| Webhook ingest | On demand | `132e3dc9-f9c7-4b80-97e0-8ad28449282a` | Yes |
| Daily digest (merged) | `0 6 * * *` | — | **No** (import via `automations/prefill-urls.md` §5) |

**Recommended:** Enable daily digest and disable legacy Mon/Wed crons to avoid duplicate runs.

---

## 5. GitHub Actions

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| `dashboard.yml` | Push/PR to data, reports, scripts, dashboard | Validate, build, **freshness check**, deploy Pages on `main` |
| `prefetch-monitor.yml` | Mon 05:30, Wed 06:30 UTC | RSS, YouTube, OpenAlex pre-fetch → commit to `main` |
| `dashboard-freshness-audit.yml` | Mon 07:00 UTC | Strict freshness audit (fails if stale) |
| `daily-digest-email.yml` | Push `*-daily-digest.md` | SMTP email (needs secrets) |

---

## 6. Mandatory agent postflight

Every agent run that touches data:

```bash
npm ci
npm run validate
npm run build:dashboard
npm run check:freshness
```

Full checklist: `automations/agent-postflight.md`

PR body must include:

```markdown
latestDataDate: YYYY-MM-DD
```

---

## 7. Key directories

| Path | Contents |
|------|----------|
| `data/secondary-sources/` | Weekly landscape YAML scans |
| `data/social-monitor/` | Feeds, social, coverage YAML per run |
| `data/social-signals.yaml` | Deduped signal rollup |
| `data/academic-literature/` | OpenAlex discoveries + core references |
| `data/tap-synthesis.json` | Orchestrator output (15 RQs); patched at build |
| `data/cron-research-map.yaml` | Cron → pillar → RQ-001–RQ-015 |
| `data/research-plan.yaml` | StS 2.0 four-pillar framework |
| `data/exports/wp15-full-corpus.json` | Full corpus export (all saved data) |
| `reports/` | Digests, scan summaries, briefings, living analysis |
| `dashboard/dist/` | Built static site (do not edit by hand) |
| `.cursor/skills/un80-*/` | Agent skills (load these first) |
| `automations/*.prompt.md` | Cursor automation prompts |
| `scripts/` | Validate, fetch, build, export |

---

## 8. npm scripts (operator cheat sheet)

```bash
npm run validate              # JSON Schema on all data files
npm run build:dashboard       # dashboard/dist/ + provenance patch
npm run check:freshness       # Fail if dashboard lags repo data
npm run fetch:monitor         # RSS + YouTube + coverage report
npm run fetch:academic        # OpenAlex + Unpaywall enrichment
npm run prefetch:monitor      # Pre-agent bundle (GHA uses this)
npm run orchestrate           # Regenerate tap-synthesis.json (needs API keys)
npm run export:corpus         # data/exports/wp15-full-corpus.json
npm run refresh:publish       # validate + build + freshness + export
npm run verify:claims         # Claim verification checklist for reports
```

---

## 9. External integrations

### Notion (MCP in Cursor)

| Database | Data source ID | Use |
|----------|----------------|-----|
| Automation log | `cc79cb1c-a897-488b-b913-02ff159f05ef` | Every run |
| Landscape scans | `a3741a6d-60d3-46e3-a8d5-9e0bb80a47df` | Weekly scan |
| Sources inbox | `c3ac8601-780a-4ae4-bc0c-2d1b04f198f5` | Webhook + social URLs |
| Briefings | `59dc0672-d74e-4e7b-bbfa-9d39ffe402e2` | Monthly draft |

Hub page: https://www.notion.so/36805383491f813fa227f709c187584a

### Linear

- Team: **ITUInnovation-hub** (key `ITU`)
- Project: **UN80 WP15 Research Hub**
- Skill: `.cursor/skills/un80-linear-sync/SKILL.md`
- Config: `data/linear-config.yaml`

### GitHub secrets (digest email)

See `docs/github-secrets-digest-email.example`. Required: `SMTP_*`, `DIGEST_EMAIL_TO`, `DIGEST_EMAIL_FROM`.

### Optional API keys (`.env`, never commit)

- `OPENALEX_MAILTO` / `UNPAYWALL_EMAIL` — academic fetch
- `RELIEFWEB_APPNAME` — innovation jobs collector
- `ANTHROPIC_API_KEY`, etc. — orchestrator only

---

## 10. Research framework mapping

**Four pillars** (`data/research-plan.yaml`):

1. Innovation landscape (RQ-001–004)
2. Needs, barriers, risks (RQ-009–011)
3. Signature innovations (RQ-005–008)
4. Hub design (RQ-012–015)

Each cron job lists `tap_rq_ids` in `data/cron-research-map.yaml`. The dashboard shows per-RQ feed chips from `rqCronFeed` (built at dashboard compile time).

---

## 11. Human operator rhythm

### Daily (when digest enabled)

1. Check email **UN80 WP15 Daily Digest (DRAFT)**
2. Review PR `digest: daily WP15 — YYYY-MM-DD`
3. Merge if accurate → dashboard updates within ~5 min
4. Check Notion automation log

### Weekly (legacy crons)

- **Monday:** Landscape PR + merge
- **Wednesday:** Social PR + merge
- **Monday 07:00 UTC:** Freshness audit GHA — investigate if red

### Monthly

- **1st:** Briefing compiler PR — Member State update draft

### On stale dashboard

```bash
git checkout main && git pull
npm ci && npm run build:dashboard && npm run check:freshness
# If fails: merge open agent PRs or run agents manually
```

---

## 12. Open PR backlog (as of July 2026)

Merge order recommended:

1. This branch (`cursor/dashboard-refresh-9eab`) — freshness guards + July data + docs
2. Open agent PRs #28–#32 — landscape/social/briefing runs
3. `sprint/review-bundle` (#20) — cloud improvements (partially superseded)

---

## 13. Constraints (non-negotiable)

- **DRAFT only** — not agreed UN policy
- **Public secondary sources only** — no Sci-Hub, no leaked docs, no internal survey raw data
- **Cite title + URL** for operational claims
- **Tier A footnotes** from `wp15-core-references.yaml` for analytical claims (`docs/ACADEMIC-RIGOUR.md`)
- **No secrets in git**

---

## 14. Related documents

| Document | Purpose |
|----------|---------|
| `docs/REPLICATION.md` | Step-by-step for any LLM to replay the pipeline |
| `docs/DATA-SCRAPING-REPORT.md` | How each dataset is collected |
| `docs/OPERATIONS.md` | Shorter day-to-day runbook |
| `automations/agent-postflight.md` | End-of-run checklist |
| `data/exports/wp15-full-corpus.json` | Machine-readable full export |

---

## 15. Escalation

| Issue | Action |
|-------|--------|
| `check:freshness` fails in CI | Rebuild dashboard; merge latest scan PRs |
| Feed fetch 4/12 OK | Normal — document in coverage YAML; agent reviews X/FB |
| Orchestrator unavailable | Dashboard uses `fallbackSynthesis` + build-time patch |
| Pages deploy 400 | Wait — concurrency group queues deploys |
| Webhook key leak | `docs/WEBHOOK-KEY-ROTATION.md` |

**Maintainer contact:** See `DIGEST_EMAIL_TO` secret / ITU innovation hub Linear project.

---

*Last updated: 2026-07-10 — branch `cursor/dashboard-refresh-9eab`*
