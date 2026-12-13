# Xtreme AI — System Audit & Refactor Plan

_Audit date: 2026-12-13 · Scope: full app (frontend, entities, functions, workflows, agents)_

---

## 1. What the audit found

### 1.1 Size

| Layer | Count | Comment |
|---|---|---|
| Page files | 113 | 20 of them are auth/marketing/public |
| Routes | 137 | Most admin surfaces are one page = one route = one sidebar link |
| Entities | 107 | Heavy overlap between families (see 1.3) |
| Backend functions | 165 | Many are single-purpose wrappers around one LLM call |
| Workflows | 29 | Schedules overlap in places |
| Agents | 10 | Only 6 have any tools; 3 have none at all |
| Agent skills | 0 (4 as of this plan) | No shared standards existed |

### 1.2 The real problem is not size — it is **unresolved duplication**

The operator is not overwhelmed by 113 pages. They are overwhelmed because **the same job has three doors**, and nothing says which door is the real one.

| Job | Doors today | Verdict |
|---|---|---|
| Start a client build | `/auto-builder`, `/business-generator`, `/client-setup`, `/build-studio`, `/build-queue`, `/pipeline-catalog`, `/projects`, `/portal-studio` | 8 doors, 9 project entities |
| Generate a brand | `/brand-lab`, `/brand-factory`, `/brand-generator`, `/design-direction`, `/logo-generator`, `/your-designs` | 6 doors |
| Generate a website | `/website-lab`, `/website-factory`, `/website-genomes`, `/template-library` | 4 doors |
| Get found (SEO) | `/rank-engine`, `/ranking-monitor`, `/race-to-rank`, `/seo-accelerator`, `/seo-launch-pad`, `/seo-standard`, `/seo-agent`, `/serp-blueprint`, `/gsc-traffic`, `/pipeline-dashboard` | 10 doors |
| Find leads | `/discovery`, `/idea-discovery`, `/opportunities`, `/lead-engine`, `/prospects`, `/audits` | 6 doors |
| "AI that does things" | `chief_architect` (189 tools), `seo_standard_agent`, 5 `lead_engine_*`, `faultline_*`, `/vision-cortex`, `/architect`, `/council-chamber`, `/assistant` | 4 chat surfaces, 10 agents |

### 1.3 Duplicated data models

- **Project/build records: 9.** `AutoBuild`, `ClientProject`, `PortalStudioProject`, `BuildProject`, `UniversalBuild`, `WebsiteFactoryProject`, `BrandProject`, `CloneProject`, `WalkthroughProject`. Each carries its own `status`, `current_step`, `profile`, `assets` and `logs`. This is the single largest source of bugs and of "which screen am I in?" confusion.
- **SEO: 12 entities.** `SeoPage`, `RankPage`, `RankEngine`, `RankKeyword`, `RankCitation`, `RankAlert`, `SerpBlueprint`, `SeoLaunchKit`, `MarketSeo`, `SeoStandardChecklist`, `Backlink`, `BacklinkProspect`.
- **Leads: 13 entities.** `BusinessProspect`, `BusinessLead`, `ScrapedLead`, `LeadSource`, `LeadRelationship`, `LeadGenConcept`, `BusinessSource`, `SourceNode`, `SourceAdapterRegistry`, `SearchOpportunity`, `PresenceAudit`, `AuditRequest`, `AuditEvidence`.

### 1.4 Agent findings

| Agent | Tools | Verdict |
|---|---|---|
| `chief_architect` | 71 entities + 118 functions = **189** | **Too broad to be reliable.** No focus, no stopping rule, high cost per turn. Split by stage. |
| `seo_standard_agent` | 9 + 20 | **Good shape.** Keep. Add the frontend/quality skills. |
| `lead_engine_hunter` | 3 + 2 | Good. Keep. |
| `lead_engine_orchestrator` | 2 + 5 | Good. Keep — this is the model for every other stage. |
| `lead_engine_analyst` | 2 + 1 | Thin. Give it the reporting surface. |
| `lead_engine_scout` | **0** | **Cannot act.** Instructions only. |
| `lead_engine_diplomat` | **0** | **Cannot act.** Cannot send anything. |
| `lead_engine_validator` | **0** | **Cannot act.** Duplicates the new Validation Agent's job. |
| `faultline_autocoder` | 3 + 1 | Keep, narrow. |
| `faultline_sentinel` | 3 + 3 | Keep, narrow. Overlaps Validation Agent — scope it to code-level self-healing only. |

No agent had a skill attached. Every agent carried its whole procedure inline in `instructions`, so there was no shared standard for quality or validation. **That gap is now closed** (see §4).

---

## 2. Target model: 6 stages, 8 buttons

The system does six things. Everything else is a tool inside one of them.

| # | Stage | The job | One button |
|---|---|---|---|
| 1 | **Overview** | What needs me today? | `/` |
| 2 | **Leads** | Find and qualify demand | `/leads` |
| 3 | **Build** | Turn a brief into a shipped asset | `/build` |
| 4 | **Grow** | Earn attention and rank | `/grow` |
| 5 | **Sell** | Convert and collect | `/sell` |
| 6 | **Agents** | Talk to the team, approve what they did | `/agents` |
| 7 | **Admin** | People, keys, connectors, billing settings | `/admin` |
| 8 | **Advanced** | Labs, legacy, experiments | `/advanced` |

Each of the six working stages is **one screen with tabs**, and its primary button **runs the whole stage chain**, not one step:

- **Build → "Build this client"** → brief → brand → site → content → validate → quality → deploy → package, with a live run log and a single approve/reject at the end.
- **Leads → "Find today's demand"** → scout → hunt → validate → score → draft outreach → queue for approval.
- **Grow → "Grow this site"** → blueprint → pages → schema → index → citations → track.
- **Sell → "Work the pipeline"** → next actions, follow-ups, proposals, invoices, approvals.

### 2.1 Page consolidation map (113 → 12 primary screens)

| New screen | Absorbs |
|---|---|
| `Overview` | AutonomousSystem, PipelineDashboard, SystemAlerts, SystemOptimization, PipelineHealth widget |
| `Leads` | LeadEngine, Discovery, IdeaDiscovery, Opportunities, Prospects, ProspectDetail, Audits, Domains, DomainPortfolio, DomainAcquisition, Markets, MarketDetail, CreateMarket |
| `Build` | AutoBuilder, BusinessGenerator, ClientSetup, BuildStudio, BuildQueue, PipelineCatalog, PreviewFactory, QARepair, ProposalFactory, Codegen, Deploy, SystemArchitecture, DataModel, UiSystem, SystemReview, BusinessProfile, Vision, Strategy, BusinessNameStudio, ContentGenerator, LogoGenerator, BrandGenerator, BrandLab, BrandFactory, DesignDirection, WebsiteLab, WebsiteFactory, TemplateLibrary, PromptLibrary, SocialMediaGenerator, SocialMediaStudio, VideoGenerator, VisualizerHub, WalkthroughStudio, YourDesigns, Enhancements, CloneStudio, ClonePipeline, RebrandStudio, PromptTransformer |
| `Grow` | RankEngine, RankingMonitor, RaceToRank, SeoAccelerator, SeoLaunchPad, SeoStandard, SeoAgent, SerpBlueprint, GscTraffic, WebsiteGenome, IndustryDNA |
| `Sell` | SalesPipeline, all `crm/*`, all `esign/*`, Invoices, Expenses, Receipts, Approvals, BusinessSuite |
| `Agents` | CouncilChamber, Assistant, Architect, VisionCortex, EmployeePortal, + the new Validation and Quality agents |
| `Admin` | Settings, Connectors, EmployeeManagement, AdminPackages, AdminPromoCodes, AdminDomainPurchase, ClientSetup |
| `Advanced` | Experiments, TestLab, ThrowTheBook, Concepts, MarketingLab, Capabilities, Generators, Sources, Playbooks, Projects, Signatures, Portal Studio |
| Public (unchanged) | Marketing, Pricing, About, Contact, SeoLanding, Coupon, FreeAudit, FreeTools, ThankYou, Login/Register/Reset/MFA, SignPortal, WalkthroughView, OAuthConsent |

**Rule:** a page that survives keeps its file and its route. It just stops being a sidebar link and becomes a tab or a panel inside its stage. Nothing is deleted until its stage screen works.

### 2.2 Data consolidation (the part that fixes the bugs)

| Now | Target | Migration |
|---|---|---|
| 9 project entities | **`Build`** (one record per client build, with `product_type`) + **`BuildDoc`** (its documents) | Map each legacy entity's `current_step`/`profile`/`assets` into `Build`. Keep legacy tables read-only for one release, then drop. |
| 12 SEO entities | **`Site`**, **`Page`**, **`Keyword`**, **`Backlink`**, **`Citation`** | `RankEngine`+`DomainPortfolio`+`MarketSeo` → `Site`; `SeoPage`+`RankPage` → `Page`; `RankKeyword` → `Keyword`; keep `RankAlert` as a derived view. |
| 13 lead entities | **`Lead`**, **`Source`**, **`Opportunity`**, **`Audit`** | `BusinessProspect`+`BusinessLead`+`ScrapedLead` → `Lead`; `LeadSource`+`BusinessSource`+`SourceNode`+`SourceAdapterRegistry` → `Source`; the rest map cleanly. |

This is the highest-value change in the whole plan and the highest risk. Do it last, behind a migration function that copies rather than moves.

---

## 3. Refactor phases

| Phase | Work | Risk | Outcome |
|---|---|---|---|
| **0 — Freeze & measure** | Snapshot current state; agree the six stages; add the two gate agents (done) | None | A baseline to judge against |
| **1 — Shell** | Black header (done), 8-button sidebar, stage screens as tab containers, everything else into Advanced | Low | 137 routes feel like 8 |
| **2 — Build stage** | One Build screen with a single "Build this client" button running the full chain, live run log, one approval at the end | Medium | The 40 build pages become one workflow |
| **3 — Leads stage** | One Leads screen: run discovery, review scored leads, approve outreach | Medium | 13 pages → 1 workflow |
| **4 — Grow + Sell** | Rank and pipeline as two screens with tabs | Medium | 10 SEO + 12 CRM pages → 2 workflows |
| **5 — Agents** | Split `chief_architect`, give the 3 tool-less agents tools, wire Validation + Quality into every stage gate | Low | Every stage has a gate that can actually run |
| **6 — Data consolidation** | 9 → 1 project entity, 12 → 5 SEO, 13 → 4 lead | High | One source of truth |
| **7 — Polish pass** | Every screen through the Quality Agent at ≥ 85 | Low | Production grade |

**Recommended order of execution:** 1 → 2 → 5 → 3 → 4 → 7 → 6. The agent layer (5) comes early because it is what keeps the rest honest.

---

## 4. Agent team

### 4.1 Created in this pass

| Agent | Role | Skills | Model |
|---|---|---|---|
| **Validation Agent** | The hard gate. Verdict PASS / PASS WITH NOTES / FAIL on every stage, with evidence and a severity-ranked repair order. | `validation-protocol`, `backend-standards` | Opus 5.5 |
| **Quality Agent** | Judges whether a screen or output is production grade. Scores 0–100 on a fixed rubric, names the lowest dimension and the top 3 fixes. Ship threshold 85. | `quality-bar`, `frontend-standards`, `backend-standards` | Opus 5.5 |

Both use a premium model by design — a gate that is cheap to run is a gate that misses things. That costs more integration credits per call than the default model.

**Shared skills now available to every agent:**
- `frontend-standards` — tokens, composition limits, the four mandatory states, responsive rules, accessibility, this codebase's specific traps.
- `backend-standards` — function contract, secrets, RLS matrix, data integrity, payments, idempotency, review checklist.
- `validation-protocol` — evidence rule, severity scale, verdicts, inspection order, report format, repair discipline.
- `quality-bar` — the 0–100 rubric, stage expectations, polish checklist, anti-patterns.

### 4.2 Existing agents — action required

| Agent | Action |
|---|---|
| `chief_architect` | **Split.** Keep it as the strategist: read-heavy, 12 entities, 8 functions. Move its 118 function tools into the stage agents. |
| `lead_engine_scout` | Give it `Source`, `SourceNode`, `LeadSource` (create/read) + `discoverSourcesRecursive`, `scoreSourceQuality`. |
| `lead_engine_diplomat` | Give it `Lead` read/update + `sendLeadOutreach`, `sendFollowUp`, `buildEmailSequence`, `enforceBrandVoice`. |
| `lead_engine_validator` | Retire as a standalone agent. Its job is now the Validation Agent, scoped to leads. |
| `lead_engine_analyst` | Add the reporting functions: `forecastMetrics`, `computeSystemScore`, `modelMarketingMix`. |
| `faultline_sentinel` | Scope to code-level self-healing only (`selfHealBuild`, `compileAndVerify`). Leave system-level validation to the Validation Agent. |
| `seo_standard_agent` | Add skills `frontend-standards` + `quality-bar` so its output is judged, not just produced. |

### 4.3 Agents still missing (highest value first)

| New agent | Stage | Why it earns its place | Suggested tools |
|---|---|---|---|
| **Intake Agent** | Build (front) | Turns a messy client conversation or form into a complete, validated build brief. Removes the biggest stall in the pipeline: the operator retyping what the client already said. | `ClientProject` read, `AutoBuild` create/update, `getIndustryOnboarding`, `getFinancialIntelligence`, `aiAssistField` |
| **Closer Agent** | Sell | Turns a qualified lead + audit into a scoped proposal with pricing, and drafts the follow-up sequence. This is the stage that produces revenue and it currently has no agent. | `Deal`, `Quote`, `ProposalPackage`, `ServiceCatalogEntry`, `generateContract`, `autoGenerateClientContract`, `sendOutreach` |
| **Delivery Agent** | Build (back) | Chases approvals, revisions and signatures so a build does not sit still. Watches `Approval`, `RevisionThread`, `EsignDocument` and escalates. | `Approval`, `RevisionThread`, `EsignDocument`, `notifyApprovalPending`, `submitRevisionRequest`, `sendEsignRequest` |
| **Reporting Agent** | Operate | One weekly digest: what shipped, what moved, what it cost, what to do next. Makes the whole system legible. | `forecastMetrics`, `computeSystemScore`, `getFinancialIntelligence`, `sendLeadDigest` |
| **Content Agent** | Grow | Owns copy quality across site, social and email against the brand voice. | `MarketingPack`, `SocialMediaAsset`, `generateWebsiteContent`, `generateSocialMediaPack`, `enforceBrandVoice`, `repurposeContent` |

### 4.4 Stage → agent → gate

| Stage | Producer agents | Gate |
|---|---|---|
| Discover | Scout → Hunter → Validator(leads) → Analyst | Validation Agent (lead quality) |
| Scope | Intake Agent | Validation Agent (brief completeness) |
| Build | Chief Architect → Faultline Autocoder | Validation Agent → Quality Agent → deploy |
| Grow | SEO Standard Agent → Content Agent | Validation Agent (indexation, schema) → Quality Agent |
| Sell | Closer Agent → Delivery Agent | Validation Agent (money path) |
| Operate | Faultline Sentinel → Reporting Agent | Validation Agent (health) → Quality Agent |

No stage advances without both gates returning SHIP / PASS.

---

## 5. Success metrics

| Metric | Now | Target |
|---|---|---|
| Sidebar links | ~90 | 8 |
| Primary screens | 113 pages | 12 |
| Project entities | 9 | 1 + docs |
| Agents that can actually act | 6 of 10 | 12 of 12 |
| Agents with shared standards attached | 0 | all |
| Clicks from login to a running build | 6+ | 2 |
| Stages with an automated gate | 0 | 6 |

---

## 6. What to do first

1. **Phase 1 shell** — finish the 8-button sidebar and the stage tab containers. One session.
2. **Phase 5 agent fixes** — split `chief_architect`, give the three empty agents their tools, attach the standards skills. One session. This makes every later phase verifiable.
3. **Phase 2 Build stage** — the single highest-utility change: one button, one run log, one approval.

Everything else follows in the order in §3.
