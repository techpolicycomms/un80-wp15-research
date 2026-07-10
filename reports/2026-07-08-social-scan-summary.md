# Social & news scan summary - 2026-07-08

**Status:** DRAFT - for human review; not an agreed UN position  
**Data:** `data/social-monitor/2026-07-08-social.yaml`, `data/social-monitor/2026-07-08-feeds.yaml`, `data/social-signals.yaml`

## Coverage

| Metric | Value |
|--------|-------|
| Agencies registered | 27 |
| Official X handles checked | Targeted public search/direct checks; no confirmed new indexed status URLs |
| Official Facebook pages checked | Targeted public search plus direct public page fetches for OICT, UNCTAD, UNESCO, UN, UNICEF, and ITU where available |
| Platforms checked | News/RSS, YouTube RSS, X public web, Facebook public web |
| Automated feeds OK | 4/12 |
| RSS items scanned | 32 |
| RSS keyword hits | 14 |
| YouTube RSS material hits | 0 |
| Public X material hits | 0 confirmed |
| Public Facebook material hits | 3 new, 1 existing cross-check |
| New material WP15 signals added to rollup | 7 |
| Low/non-material or likely false-positive hits | 5 |

## Method and limitations

- Ran `npm run fetch:youtube`, which delegates to the public feed monitor and wrote `data/social-monitor/2026-07-08-feeds.yaml`.
- Reviewed official handles/pages from `data/un-agencies-social.yaml` using public web search/fetch only. No private data, authenticated sessions, APIs, or high-volume scraping were used.
- Registered YouTube RSS URLs again returned HTTP 404 in this environment; the automated pass still scanned system/news feeds and agency news RSS where available.
- Direct public X fetches returned HTTP 400 and targeted public searches did not surface confirmed new indexable official X status URLs for the monitoring keywords. This is recorded as a platform limitation, not evidence of no posts.
- Facebook public review exposed sparse page metadata or login walls for some pages. Targeted public search/fetch confirmed new official OICT, UNESCO, and UNCTAD Facebook signals and rechecked an existing ITU AI Governance signal.
- Country-office and national-committee results surfaced during search, including UNICEF Canada and UNDP country pages, but were excluded because this run is limited to official registry accounts.
- Notion MCP returned `needsAuth`; Sources inbox and Notion Living Analysis updates could not be completed in-agent. A local Living Analysis note was added for follow-up sync.

## New material WP15 signals

| Platform | Agency | Signal | Relevance | Why it matters |
|----------|--------|--------|-----------|----------------|
| News | UN News | [New coalition puts children's rights at the centre of the AI age](https://news.un.org/feed/view/en/story/2026/07/1167891) | Action 62 | Adds current UN-system context on child-rights safeguards as AI becomes part of learning, play, and development. |
| News | UN News | [When AI hurts people, who's to blame?](https://news.un.org/feed/view/en/story/2026/07/1167886) | Action 62 | Frames AI accountability and human-rights risk at the first UN summit on AI governance. |
| News | UNICC | [Safety Evaluation of an Institutional LLM-RAG Deployment](https://www.unicc.org/wp-content/uploads/2026/07/Safety-Evaluation-of-an-Institutional-LLM-RAG-Deployment.pdf#new_tab) | Both | Directly links the shared ICT provider to AI safety evaluation for institutional LLM-RAG deployment. |
| News | UNICC | [UNICC Contributes to UN Open Source Week 2026](https://www.unicc.org/news/2026/06/29/unicc-at-ospos2026/) | Both | Connects UNICC with open-source programme-office practice, AI, and reusable tools. |
| Facebook | OICT | [Open Source x AI Day at UN Open Source Week 2026](https://www.facebook.com/UnitedNationsUnite/posts/tune-in-by-watching-live-as-we-launch-open-source-x-ai-day-at-un-open-source-wee/1648748017254815/) | Both | Official OICT post co-led with ODET reinforces the open-source, AI, and reusable-tools bridge between Action 61 and Action 62. |
| Facebook | UNESCO | [AI governance should benefit everyone](https://www.facebook.com/unesco/posts/artificial-intelligence-is-shaping-our-futurebut-how-we-govern-it-will-shape-its/1411336744375203/) | Action 62 | Official UNESCO post marks the UN Global Dialogue on AI Governance and human-centric AI governance. |
| Facebook | UNCTAD | [FDI rebound driven by strategic sectors like AI](https://www.facebook.com/UNCTAD/posts/pfbid0dVJn5sXZ1yU2pBJvKqEq9sr9KnPGfcu9Vg47SgXSgBanRB7Us2vWp6L1KcmWhtT7l) | Action 62 | Adds public evidence of frontier-technology investment demand around AI and digital-economy sectors. |

## Existing material context cross-checked

| Platform | Agency | Signal | Relevance | Why it matters |
|----------|--------|--------|-----------|----------------|
| Facebook | ITU | [Artificial intelligence is advancing faster than governance frameworks](https://www.facebook.com/ITU/videos/artificial-intelligence-is-advancing-faster-than-governance-frameworksthe-global/1667321734693446/) | Action 62 | Existing rollup signal reconfirmed; promotes the 6-7 July Global Dialogue on AI Governance and links it to the Global Digital Compact. |
| News | UN Global Pulse | [Transforming Development: AI, Innovation & Partnerships for the SDGs](https://www.unglobalpulse.org/transforming-development-ai-innovation-partnerships-for-the-sustainable-development-goals-sdgs/) | Action 62 | Older feed item remains useful background for TAP demand sensing and accelerator framing. |

## RSS hits and QA notes

The automated feed pass also carried forward known UNICC items already useful as Action 61/62 background: the AI-driven crisis simulation, the biennial report, UN Virtual Worlds Day, the April UN Innovation Update, Girls in ICT Day, and UN-SWAP institutional visibility. The latter two are retained as background rather than treated as new material evidence.

The two new WHO URLs appended by the automated rollup step were reclassified as false positives:

- The Ebola Bundibugyo diagnostic-test item matched `platform` in a regulatory context, not WP15 ICT consolidation or TAP.
- The newborn-screening item matched `ict` as unrelated substring/noise, not a substantive ICT signal.

The recurring WHO PABS open letter remains low-confidence background because its technology references concern health countermeasures rather than ICT consolidation or TAP.

## Recommended follow-up

- Complete the Notion Sources inbox and WP15 Living Analysis update after Notion MCP authentication is restored. Suggested Sources inbox topic values: `facebook; action_62` for UNESCO/UNCTAD and `facebook; both` for OICT.
- Tighten `scripts/lib/monitor-keywords.mjs` matching so `ict`, `tap`, and generic terms such as `platform` are word-boundary and context aware.
- Refresh or verify registered YouTube channel RSS URLs for UN, UNICEF, WHO, UNHCR, UNDP, UN Women, UNESCO, and FAO.
- Continue using public web review for X/Facebook unless authenticated APIs become available; document access limits each run.
- Carry the UNICC LLM-RAG safety-evaluation and OICT Open Source x AI Day signals into the next briefing/living-analysis refresh.
