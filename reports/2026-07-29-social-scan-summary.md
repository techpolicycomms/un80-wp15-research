# Social & news scan summary - 2026-07-29

**Status:** DRAFT - for human review; not an agreed UN position  
**Data:** `data/social-monitor/2026-07-29-social.yaml`, `data/social-monitor/2026-07-29-feeds.yaml`, `data/social-signals.yaml`

## Coverage

| Metric | Value |
|--------|-------|
| Agencies registered | 27 |
| Official X handles checked | Low-volume public profile/status review across tier-1 and major tier-2/3 handles; confirmed status URLs for @unicc_ict, @UN_OICT, @ITU |
| Official Facebook pages checked | Public page fetches + targeted search for OICT, ITU, UN, UNICC, UNESCO, WHO, UNICEF, UNHCR, UNDP, UN Women |
| Platforms checked | News/RSS, YouTube RSS, X public web, Facebook public web |
| Automated feeds OK | 5/12 |
| RSS items scanned | 40 |
| RSS keyword hits | 13 |
| YouTube RSS material hits | 0 |
| Public X material hits | 6 new confirmed status URLs |
| Public Facebook material hits | 0 new confirmed this run (sparse/login-wall metadata) |
| New material WP15 signals | 8 |
| Likely false-positive or non-material hits | 5 |

## Method and limitations

- Ran `npm run fetch:youtube`, which delegates to the public feed monitor and wrote `data/social-monitor/2026-07-29-feeds.yaml`.
- Reviewed public official accounts from `data/un-agencies-social.yaml` using low-volume page/status fetches and targeted web search. No private data, authenticated sessions, platform APIs, or high-volume scraping were used.
- UNESCO YouTube RSS responded with no monitoring-keyword hits. UNICEF, WHO, UNHCR, UNDP, UN Women, and FAO YouTube endpoints returned HTTP 404; UN Secretariat YouTube returned HTTP 500.
- Public X access was better than recent Wed runs: official status `og:description` text was available for @unicc_ict, @UN_OICT, and @ITU. `@UNDigitalEmerg` returned HTTP 404 (profile not found) — ODET remains on the watch list for handle verification.
- Facebook public page HTML exposed only sparse metadata / login-wall content; no new indexable official Facebook post URLs were confirmed. Coverage is targeted public review, not complete page scraping. Prior-week OICT/ITU Facebook material remains in the rollup.
- Corrected UNICC registry entries to official `@unicc_ict` and `facebook.com/unicc.ict` (linked from unicc.org); prior `@UNICC` / `facebook.com/UNICC.org` paths were stale/unrelated.
- Exact new URLs were cross-checked against `data/secondary-sources/`; none of the new UNICC IFI / EPFL / Digital ID / FireForm X URLs were already present. Topic overlap exists with `shared_services_default_duplication_test`, `secretariat_digital_reuse_interoperability_gap`, `ceb_shared_technology_services_interoperability`, and `odet_system_digital_focal_point` in `data/overlap-signals.yaml`.

## New material WP15 signals

| Platform | Agency | Signal | Relevance | Why it matters |
|----------|--------|--------|-----------|----------------|
| News | UNICC | [IFI Network collaboration platform](https://www.unicc.org/news/2026/07/28/unicc-supports-new-collaboration-platform-for-the-ifi-network/) | Action 61 | Managed-cloud migration, security assessment, and ongoing managed support — concrete shared-services delivery. |
| News | UNICC | [EPFL LLM safety evaluation](https://www.unicc.org/news/2026/07/20/unicc-and-epfl-advance-responsible-ai-through-joint-evaluation-of-llm-safety/) | Both | Institutional LLM-RAG safety framework after AI for Good; shared digital foundations + responsible AI. |
| News | UNICC | [Digital Foundations for the AI Era](https://www.unicc.org/news/2026/07/13/digital-foundations-for-the-ai-era-unicc-at-leading-global-events/) | Both | Explicit shared-AI-infrastructure framing linked to UN80 / UN 2.0 / Global Digital Compact. |
| X | UNICC | [UN Digital ID BSAFE](https://x.com/unicc_ict/status/2077377685773258801) | Action 62 | Direct digital-identity product signal for UN system staff credentials. |
| X | UNICC | [80+ open-source solutions at scale](https://x.com/unicc_ict/status/2077695155574886637) | Both | Reuse / anti-duplication narrative central to Action 61 consolidation. |
| X | UNICC | [IFI platform migration post](https://x.com/unicc_ict/status/2082054845276549613) | Action 61 | Social echo of the managed shared-services delivery announcement. |
| X | OICT | [FireForm certified DPG](https://x.com/UN_OICT/status/2077125034489921947) | Both | Hackathon-to-DPG pathway — TAP-style reusable product signal. |
| X | OICT | [Global Dialogue on AI Governance](https://x.com/UN_OICT/status/2077837678314213680) | Action 62 | Current OICT social framing of multilateral AI governance cooperation. |

## Existing or background context

- [UNICC Contributes to UN Open Source Week 2026](https://www.unicc.org/news/2026/06/29/unicc-at-ospos2026/) and the LLM-RAG white paper PDF were added by the feed pass because they were absent from the main-branch rollup; they remain material cross-cutting context.
- UN Global Pulse's older AI, innovation, and partnerships item remains Action 62 background.
- Known UNICC cybersecurity / biennial report / virtual worlds items remain carry-forward Action 61/both context.
- ITU public X posts reviewed this week were connectivity/inclusion/AI-gender-gap background rather than new Action 61/62 consolidation or TAP developments.

## RSS QA

The automated rollup appended nine URLs. Manual review reclassified four as non-material:

- UN News climate story matched `ict` inside “addiction”.
- WHO immunization story matched `ict` inside “conflict”.
- Two WHO “innovation” health items are background_low (not ICT consolidation / TAP).

## Watch list and follow-up

- ODET (`@UNDigitalEmerg`) public X profile returned 404; verify the current official handle and continue targeted review.
- Tighten `ict` / `tap` / generic `platform` matching with word boundaries.
- Refresh YouTube RSS endpoints returning 404/500.
- Notion Sources inbox + WP15 Living Analysis updates depend on Notion MCP authentication in this environment.
