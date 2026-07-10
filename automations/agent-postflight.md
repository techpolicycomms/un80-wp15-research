# Agent postflight — mandatory end-of-run checklist

Every Cursor cloud agent, local SDK run, and GitHub Action that touches `data/` or `reports/` **must** complete this checklist before finishing.

## 1. Build and validate

```bash
npm ci
npm run validate
npm run build:dashboard
npm run check:freshness
```

If `check:freshness` fails:

- Run `npm run build:dashboard` again (patches `dashboard/dist/tap-synthesis.json` provenance from latest scan/social/report dates).
- Do **not** hardcode dates in `dashboard/index.html` or `dashboard/app.js`.
- If repo data is genuinely stale (>14 days), still build the dashboard but note the gap in the PR and Linear issue.

## 2. PR policy

| Situation | Action |
|-----------|--------|
| Material new YAML, signals, or report | Open PR to `main` |
| No material delta | Do **not** open PR; log no-op in Linear |
| Digest run (daily) | Always open PR — digest file is the deliverable |

**PR title examples:** `data: landscape scan 2026-07-14`, `digest: daily WP15 — 2026-07-14`

**PR body must include:**

```markdown
## Freshness
- latestDataDate: YYYY-MM-DD
- npm run check:freshness: pass

## Summary
(bullets)

## DRAFT
Working material — not agreed UN position.
```

## 3. Merge → GitHub Pages

The public dashboard at https://techpolicycomms.github.io/un80-wp15-research/ updates **only** when:

1. PR merges to `main`
2. `.github/workflows/dashboard.yml` passes (validate + build + freshness)
3. Pages deploy job completes

**Open agent PRs do not update the live dashboard.** Importing July data into a feature branch without merging left the site on June dates — this checklist prevents recurrence.

## 4. Corpus export (handover / audit)

On significant runs or monthly handover:

```bash
npm run export:corpus
```

Commits `data/exports/wp15-full-corpus.json` when requested for audit trails.

## 5. Notion + Linear

- Automation log row (data source `cc79cb1c-a897-488b-b913-02ff159f05ef`)
- Linear issue `[run] <job> — YYYY-MM-DD` in **UN80 WP15 Research Hub**
- Attach PR URL and `latestDataDate`

## 6. Cron coordination

| Job | When | Pre-fetch |
|-----|------|-----------|
| Pre-fetch (GHA) | Mon 05:30, Wed 06:30 UTC | `prefetch-monitor.yml` |
| Landscape agent | Mon 06:00 UTC | After pre-fetch |
| Social agent | Wed 07:00 UTC | After pre-fetch |
| Briefing | 1st 08:00 UTC | — |
| Freshness audit (GHA) | Mon 07:00 UTC | Fails if dashboard stale |

See `data/cron-research-map.yaml` for RQ mappings.

## Reference

- Operator guide: `docs/HANDOVER.md`
- LLM replication: `docs/REPLICATION.md`
- Data collection methods: `docs/DATA-SCRAPING-REPORT.md`
