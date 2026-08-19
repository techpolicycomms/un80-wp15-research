# Social & news scan summary - 2026-08-19

**Status:** DRAFT - for human review; not an agreed UN position  
**Data:** `data/social-monitor/2026-08-19-social.yaml`, `data/social-monitor/2026-08-19-feeds.yaml`, `data/social-monitor/2026-08-19-coverage.yaml`, `data/social-signals.yaml`

> This document might be updated as implementation progresses. It does not represent an agreed position, policy or decision of the United Nations.

## Coverage

| Metric | Value |
|--------|-------|
| Agencies registered | 27 |
| Official X handles reviewed | 26 reachable + 1 corrected (ODET) |
| Official Facebook pages reviewed | 20 registered (public metadata / targeted search) |
| Platforms checked | News/RSS, YouTube RSS, X public web, Facebook public web, official public web cross-check |
| Automated feeds OK | 5/12 (coverage) / 4/12 (fetch pass) |
| RSS items scanned | 32 |
| RSS keyword hits | 12 |
| YouTube RSS material hits | 0 |
| Public X material hits | 16 confirmed status URLs |
| Public Facebook material hits | 0 new confirmed permalinks |
| Official web material cross-checks | 2 |
| New material WP15 signals added to rollup | 21 |
| Low/non-material or likely false-positive hits | 4 |
| Rollup unique URLs | 55 |

## Method and limitations

- Ran `npm run fetch:youtube`, which delegates to the public feed monitor and wrote `data/social-monitor/2026-08-19-feeds.yaml`. Also ran `npm run check:monitor` → `data/social-monitor/2026-08-19-coverage.yaml`.
- Reviewed official handles/pages from `data/un-agencies-social.yaml` using public web search/fetch only. No private data, authenticated sessions, X API, Meta API, or high-volume scraping were used.
- **X:** Unauthenticated profile fetches returned HTTP 200 for most registered handles. Confirmed status URLs were recovered from public HTML plus `og:description` on individual posts. `@UNHCR` returned a sparse profile page this run. `@UNDigitalEmerg` returned **HTTP 404**.
- **Facebook:** `facebook.com/unicc.ict` was login-walled. OICT (`UnitedNationsUnite`) and ITU pages were reachable as public page metadata, but no new official post permalinks were confirmed. Facebook is recorded as **limited / no new confirmed public post URLs**.
- Registered YouTube RSS URLs again returned HTTP 404 or 500 in this environment.
- Registry corrections from public verification: UNICC official X/Facebook are `@unicc_ict` / `facebook.com/unicc.ict` (`x.com/UNICC` is a different organization). ODET official X is `@ODET_UN`.

## New material WP15 signals

| Platform | Agency | Signal | Relevance | Why it matters |
|----------|--------|--------|-----------|----------------|
| News | UNICC | [IFI Network collaboration platform on managed cloud](https://www.unicc.org/news/2026/07/28/unicc-supports-new-collaboration-platform-for-the-ifi-network/) | Action 61 | Concrete shared-services delivery: Drupal platform on UNICC managed cloud, security testing, ongoing managed support. Overlaps `uniqcloud_shared_private_cloud_maturity`. |
| News | UNICC | [UNICC–EPFL institutional LLM-RAG safety evaluation](https://www.unicc.org/news/2026/07/20/unicc-and-epfl-advance-responsible-ai-through-joint-evaluation-of-llm-safety/) | Both | Reusable AI assurance methodology from the UNICC AI Hub; relevant to common ICT capacity (61) and TAP/innovation (62). |
| News | UNICC | [Digital Foundations for the AI Era](https://www.unicc.org/news/2026/07/13/digital-foundations-for-the-ai-era-unicc-at-leading-global-events/) | Both | Shared foundations, Foundational AI Platforms (Factory/Gateway/Studio), and UN Digital ID presented at Global Dialogue / AI for Good / WSIS. |
| News | UNICC | [Open Source Week 2026 contribution](https://www.unicc.org/news/2026/06/29/unicc-at-ospos2026/) | Both | OSPO, Open Source Policy, DPI sustainability session, UN Open Source Platform hosting — interoperability and reusable building blocks. |
| X | UNICC | [UNIQCloud private cloud](https://x.com/unicc_ict/status/2084623015485079743) | Action 61 | Direct promotion of UN-controlled private cloud for system workloads. |
| X | UNICC | [Open source to reduce duplication](https://x.com/unicc_ict/status/2084987625396375969) | Action 61 | Explicit shared-capability / anti-duplication framing. Overlaps `shared_services_default_duplication_test`. |
| X | UNICC | [UN Digital ID BSAFE feature](https://x.com/unicc_ict/status/2077377685773258801) | Action 62 | TAP digital-ID use case: verified BSAFE certificates in a common wallet. Cross-links CEB UN Digital ID sources. |
| X | OICT | [FireForm certified DPG](https://x.com/UN_OICT/status/2077125034489921947) | Action 62 | RebootTheEarth winner certified as a Digital Public Good. |
| X | OICT | [RebootTheEarth 2026 Qatar](https://x.com/UN_OICT/status/2085395922293264454) | Action 62 | Pipeline for AI/open-source solutions intended as digital public goods (23–26 Sept). |
| X | OICT | [DPI / interoperable geospatial data](https://x.com/UN_OICT/status/2085012755518505103) | Both | DPI + interoperability language from UNGGIM. Overlaps `ceb_shared_technology_services_interoperability`. |
| X | ODET | [DPI Safeguards Working Groups 2026–2027](https://x.com/ODET_UN/status/2088366761234092536) | Action 62 | Operational call for DPI safeguards guidance — TAP/DPI landscape. |

## Existing material context cross-checked

| Platform | Agency | Signal | Relevance | Why it matters |
|----------|--------|--------|-----------|----------------|
| Facebook | OICT | [UN Partner Day on AI readiness / ICT governance](https://www.facebook.com/UnitedNationsUnite/posts/today-united-nations-office-of-information-and-communications-technology-joined-/1215867983876156/) | Both | Existing rollup signal; OICT Facebook page still reachable, no new permalinks this week. |
| Official web | ODET / OICT | [UN Open Source Week 2026](https://www.unopensource.org/) | Both | Reconfirmed via OICT livestream news and UNICC Open Source Week recap. |
| News | UNICC | [Biennial Report 2024–2025](https://www.unicc.org/wp-content/uploads/2026/05/UNICC-2024-2025-Biennial-Report-1.pdf#new_tab) | Action 61 | Carry-forward core shared-services source; already in `data/secondary-sources/`. |

## Watch list (tier-1, no new WP15 social signal in 14 days)

| Agency | Notes |
|--------|-------|
| UN Secretariat (`@UN`) | Public X reachable; recent posts did not match monitoring keywords. |

UNICC, OICT, ODET (`@ODET_UN`), and ITU all produced material keyword-matching public posts this cycle.

## RSS hits and QA notes

Automated RSS added five new UNICC URLs (IFI platform, EPFL LLM safety + PDF, Digital Foundations, Open Source Week) plus three keyword-noise items:

- UN News Lebanon item matched `ict` as a substring in "conflict" — **false_positive**.
- WHO Timor-Leste malaria-free certification matched `ict` without WP15 substance — **false_positive**.
- WHO–AU health-systems MoU mentions innovation/digital in a health context — **background_low**.

Carry-forward UNICC cybersecurity (Geneva Cyber Week), Biennial Report, Virtual Worlds Day, and UN Global Pulse AI/innovation item remain in the feeds file.

## Cross-reference

- UN Digital ID BSAFE social signal overlaps CEB/UNJSPF digital-ID entries already in `data/secondary-sources/2026-06-08-scan.yaml`, `2026-06-15-scan.yaml`, and `2026-06-22-scan.yaml`.
- UNIQCloud / managed-cloud IFI item overlaps `data/secondary-sources/2026-05-23-first-iteration-scan.yaml` (UNIQCloud) and overlap signal `uniqcloud_shared_private_cloud_maturity`.
- Open-source / anti-duplication language overlaps `shared_services_default_duplication_test` in `data/overlap-signals.yaml`.
- No new social URL duplicated an existing `data/secondary-sources/` URL this week.

## Briefing feed (high-priority for monthly compiler)

1. UNICC managed-cloud IFI platform (Action 61)
2. UNIQCloud X reminder (Action 61)
3. UN Digital ID BSAFE (Action 62)
4. FireForm DPG + RebootTheEarth 2026 (Action 62)
5. Digital Foundations / Foundational AI Platforms (both)
6. ODET DPI Safeguards Working Groups (Action 62)

## Recommended follow-up

- Tighten `scripts/lib/monitor-keywords.mjs` so `ict` is word-boundary aware and does not match "conflict".
- Keep using `@unicc_ict` and `@ODET_UN`; do not revert to stale `@UNICC` / `@UNDigitalEmerg`.
- Refresh registered YouTube channel RSS URLs (still 404/500).
- Continue public web review for X/Facebook unless authenticated APIs become available (ITU-123).
- Notion Sources inbox and Living Analysis could not be updated in-agent this run (Notion MCP `needsAuth`).

## Notion / Linear blockers

- **Notion MCP:** `needsAuth` — Sources inbox row and WP15 Living Analysis page (`36805383-491f-8001-b865-dd36e49d309d`, parent hub `36805383-491f-813f-a227-f709c187584a`) were **not** updated.
- **Linear MCP:** not available in this environment — run issue `[run] Social & news monitor — 2026-08-19` was **not** created.
