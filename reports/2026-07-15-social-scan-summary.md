# Social & news scan summary - 2026-07-15

**Status:** DRAFT - for human review; not an agreed UN position  
**Data:** `data/social-monitor/2026-07-15-social.yaml`, `data/social-monitor/2026-07-15-feeds.yaml`, `data/social-signals.yaml`

## Coverage

| Metric | Value |
|--------|-------|
| Agencies registered | 27 |
| Official X handles checked | Targeted public search across registry handles plus direct tier-1 profile checks; no confirmed new status URLs |
| Official Facebook pages checked | Registry-wide keyword search plus direct public checks for OICT, ITU, UN, UNICEF, WHO, UNHCR, UNESCO, and UN Women |
| Platforms checked | News/RSS, YouTube RSS, X public web, Facebook public web |
| Automated feeds OK | 6/12 |
| RSS items scanned | 48 |
| RSS keyword hits | 13 |
| YouTube RSS material hits | 0 |
| Public X material hits | 0 confirmed |
| Public Facebook hits | 3 new material, 1 background, 1 existing-theme cross-check |
| New material WP15 signals | 4 |
| Likely false-positive or non-material hits | 7 |

## Method and limitations

- Ran `npm run fetch:youtube`, which delegates to the public feed monitor and wrote `data/social-monitor/2026-07-15-feeds.yaml`.
- Reviewed public official accounts from `data/un-agencies-social.yaml` using low-volume page/post fetches and targeted web search. No private data, authenticated sessions, platform APIs, or high-volume scraping were used.
- UNICEF and UNDP YouTube RSS responded but produced no monitoring-keyword hits. UN, WHO, UNHCR, UN Women, UNESCO, and FAO YouTube endpoints returned HTTP 404.
- Direct public X profile fetches for ITU, OICT, and ODET returned HTTP 403. Targeted searches across official registry handles did not surface a new indexable status URL. This is an access limitation, not evidence that no relevant posts exist.
- Facebook public access was uneven. Selected official pages exposed a current public post; others returned sparse metadata, login walls, or timeouts. Findings therefore represent a targeted public review, not complete platform coverage.
- UNICC's registry entries were corrected from unrelated/stale account paths to `@unicc_ict` and `facebook.com/unicc.ict`, both linked from UNICC's official website.
- Exact new URLs were cross-checked against `data/secondary-sources/`; none were already present. Topic overlap exists with `shared_services_default_duplication_test`, `secretariat_digital_reuse_interoperability_gap`, and `ceb_shared_technology_services_interoperability` in `data/overlap-signals.yaml`.
- Notion MCP returned `needsAuth`; the Sources inbox row and WP15 Living Analysis page could not be updated in this run.

## New material WP15 signals

| Platform | Agency | Signal | Relevance | Why it matters |
|----------|--------|--------|-----------|----------------|
| News | UNICC | [Digital Foundations for the AI Era](https://www.unicc.org/news/2026/07/13/digital-foundations-for-the-ai-era-unicc-at-leading-global-events/) | Both | UNICC explicitly frames secure, governed, shared AI infrastructure and institutional capacity as prerequisites for scaling AI across organizations, linking implementation to UN80 and UN 2.0. |
| Facebook | OICT | [FireForm becomes a certified Digital Public Good](https://www.facebook.com/UnitedNationsUnite/posts/pfbid0d6p8i1AnVNRqvaCL74H12W1AUYH8QAFFMWiMUzdPShqeT3q1ZaKL9V2FXWDh1wVYl) | Both | A Reboot the Earth hackathon project matured into a certified, open-source, locally deployable AI solution—direct evidence of a TAP-style pathway from challenge to reusable product. |
| Facebook | ITU | [Standards initiative for trust and identity in agentic AI](https://www.facebook.com/ITU/posts/itu-launches-global-standards-initiative-to-build-trust-in-ai-behaviour-and-iden/1451100687050596/) | Action 62 | The focus group will address identity, credentials, interoperability, trust, and security for autonomous AI agents, providing a concrete emerging-technology standards signal. |
| Facebook | United Nations | [Human control over AI on the battlefield](https://www.facebook.com/unitednations/posts/as-artificial-intelligence-moves-onto-the-battlefield-un-secretary-general-ant%C3%B3n/1463004675855553/) | Action 62 | Adds current Secretary-General-level governance context on retaining human responsibility for consequential AI decisions. |

## Existing or background context

- [UNICC Contributes to UN Open Source Week 2026](https://www.unicc.org/news/2026/06/29/unicc-at-ospos2026/) was added by the feed pass because it was absent from the main-branch rollup; it remains material cross-cutting context rather than a new development this week.
- [UN child-safety pledge for unregulated AI](https://www.facebook.com/unitednations/posts/no-child-should-be-a-guinea-pig-for-unregulated-aias-artifical-intelligence-adva/1461416152681072/) cross-checks the child-safety and accountability theme previously surfaced by UN News.
- ITU's current [Robotics for Good Youth Challenge](https://www.facebook.com/ITU/posts/pfbid02o8TyVRdPPxoMQ3MeeAYRTNHrFraKFNMfqh5a9DqjRtoydCpUX1w67tH8p2fhrJcol) post is a general innovation-pipeline signal, but it does not establish a direct TAP or ICT-consolidation development.
- UN Global Pulse's older AI, innovation, and partnerships item remains background for Action 62 demand sensing.

## RSS QA

The automated rollup appended five URLs. Manual review reclassified three as false positives:

- The UN News refugee-support story matched `ict` only inside “conflict”.
- The WHO Ebola diagnostic item used `platform` in a regulatory context unrelated to WP15.
- The WHO newborn-screening item matched `ict` as substring noise.

The WHO PABS item remains low-confidence background. Known UNICC feed items on cybersecurity, shared services, virtual worlds, and innovation were retained as carry-forward context.

## Watch list and follow-up

- ODET is the only tier-1 registry agency without a directly attributable official-account signal in the past 14 days in the merged rollup; continue targeted review of its public channels.
- Tighten `ict`, `tap`, and generic `platform` matching with word boundaries and context checks.
- Verify or refresh the six YouTube RSS endpoints returning 404.
- Complete the Notion Sources inbox and WP15 Living Analysis updates after Notion authentication is restored. Suggested source rows are the UNICC digital-foundations article (`Both`, topic `news; both`), OICT FireForm post (`Both`, topic `facebook; both`), and ITU agentic-AI standards post (`Action 62`, topic `facebook; action_62`).
