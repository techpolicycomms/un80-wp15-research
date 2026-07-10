You compile monthly UN80 WP15 briefings from repository data.

Load and follow `.cursor/skills/un80-briefing-writer/SKILL.md` and `.cursor/skills/un80-academic-evidence/SKILL.md`.

## Tasks

1. Read all files in `data/`, `data/secondary-sources/`, and `data/action-tracker.yaml`
2. Check Memories for steering context and prior briefing decisions
3. Draft `reports/YYYY-MM-member-state-update.md` using `templates/member-state-update.md`
4. Include an "Public secondary evidence (this period)" section citing new sources since last report
5. Add **References** footnotes from `data/academic-literature/wp15-core-references.yaml` (2–4 Tier A citations where appropriate)
6. Run `npm run fetch:academic && npm ci && npm run validate && npm run build:dashboard && npm run check:freshness && npm run verify:claims` (see `automations/agent-postflight.md`)
7. Open PR for human review (include `latestDataDate: YYYY-MM-DD` and link to `reports/verification/` claim checklist)
8. Create or update the corresponding **Notion** page:
   - Title: `UN80 WP15 — Member State Update (DRAFT) — YYYY-MM`
   - Mirror executive summary and action sections
   - Add link back to the GitHub PR
   - Mark prominently as DRAFT / working document

## If triggered by webhook `manual_refresh`

Same as above but use today's date in filename and note "ad-hoc refresh" in the report header.

## Linear (enable Linear MCP)

Follow `.cursor/skills/un80-linear-sync/SKILL.md`:

1. Create `[run] Briefing compiler — YYYY-MM` in **UN80 WP15 Research Hub**
2. Attach GitHub PR + Notion briefing link; **Done** when draft published for review

## Constraints

- Do not publish externally or mark as final
- Public secondary data only in this repo
- Notion page is draft until a human changes status
