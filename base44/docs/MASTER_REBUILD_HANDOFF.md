# MASTER REBUILD HANDOFF — Autonomous Growth Pipeline

**Audience:** an external builder rebuilding this system from scratch.
**Scope:** end-to-end rebuild plan, data model, function inventory, workflow inventory, seed lists, credentials, build order, and the enhancements to make it better than the current version.
**Status of the current system:** live, published, ~107 entity schemas, ~160 backend functions, 29 workflows, 10 agents, 35 shared server modules.

Read sections 1–4 before writing any code. Section 11 is the actual build order. Section 12 is what to improve on purpose rather than copy.

---

## 1. What this system actually is

A multi-tenant growth operating system for service businesses (built for the concrete/epoxy flooring trade, but the shape is industry-agnostic). It does four jobs:

1. **Demand** — finds people who need the service before they search for it.
2. **Build** — turns a business into a branded website, content, SEO and social presence.
3. **Grow** — ranks those sites, tracks them, and reports.
4. **Control** — an admin/operator console with approvals, billing, clients and health.

Everything is record-driven. A "market", a "client", a "build", a "page" and a "lead" are rows, not separate deployments. That is the single most important architectural decision to preserve.

---

## 2. Non-negotiable design principles

Copy these or the rebuild will fail in the same ways this one nearly did.

1. **One control plane, many outputs.** Never generate a separate app per client. One app, records per tenant.
2. **Idempotent everything.** Every long job is keyed by an `idempotency_key`; re-running must not duplicate work or double-charge.
3. **Checkpointed pipelines.** Long processes persist `current_step` on the record and resume. No in-memory state across invocations.
4. **Approval gates before spend and before publish.** Anything that costs money or goes public pauses for a human.
5. **Server-side price authority.** Product and price are resolved server-side from a catalog; the client only sends an id and a bounded quantity.
6. **Nothing important is computed in the browser.** The frontend renders state; the server decides it.
7. **Every automation has a manual trigger.** If a workflow is paused, a human must still be able to run the same function.
8. **Secrets never touch the database.** Keys live in platform secrets; records hold only ids and references.
9. **Fail visible.** Failures write to the record (`error`, `status`) and to a health table — never a silent catch.
10. **The system must be able to explain itself.** Every generated artifact stores the prompt version and inputs that produced it.

---

## 3. The four planes (architecture)

### Plane A — Demand intelligence
Discover → scrape → extract → validate → score → route.
Records: `LeadSource`, `SourceAdapterRegistry`, `SourceNode`, `ScrapedLead`, `BusinessLead`, `BusinessProspect`, `LeadRelationship`, `DiscoveryRun`, `LeadGenConcept`.
Functions: `seedLeadSources`, `seedSourceGraph`, `discoverSourcesRecursive`, `scrapeLeadSources`, `runDiscoveryScrape`, `discoverBusinessLeads`, `validateLeads`, `scoreLeads`, `enrichHotLead`, `scoreSourceQuality`, `syncLeadsToHubspot`, `sendLeadDigest`.

### Plane B — Build factory
Idea → spec → architecture → data model → UI system → code manifest → provision → deploy.
Records: `IdeaCandidate`, `VisionCortexIdea`, `AutoBuild`, `BuildProject`, `ImplementationPlan`, `ImplementationPhase`, `ValidationRun`, `ValidationResult`, `RepairTask`, `RepairJob`, `ProductPackage`, `ProvisioningRecord`.
Functions: `visionCortexDiscover`, `visionCortexValidate`, `visionCortexProvision`, `receiveVisionCortexIdea`, `scoreIdeaCandidate`, `promoteIdeaToAutoBuild`, `runAutonomousBuild`, `processAutoBuildStep`, `generateSystemArchitecture`, `generateDataModel`, `generateUiSystem`, `generateCodeManifest`, `compileAndVerify`, `deploySystemBuild`, `deployAutoBuildSite`, `verifyDeployment`, `packageValidatedBuild`, `runValidationLoop`, `selfHealBuild`, `recoverStuckAutoBuilds`.

### Plane C — Growth & ranking
Site → SEO pages → citations → rankings → alerts → refresh.
Records: `SeoPage`, `SeoLaunchKit`, `SeoStandardChecklist`, `RankEngine`, `RankKeyword`, `RankPage`, `RankCitation`, `RankAlert`, `SerpBlueprint`, `Backlink`, `BacklinkProspect`, `DomainPortfolio`, `DomainCandidate`, `CitationDirectory`, `IntentMap`, `WebsiteGenome`.
Functions: `runRankEngine`, `syncRankings`, `trackLiveRankings`, `checkRankAlerts`, `submitToGSC`, `bulkSubmitGSC`, `submitIndexNow`, `generate-seo-page`, `buildInternalLinks`, `buildCitationPlan`, `autoBuildCitations`, `trackAiCitations`, `optimizeAeo`, `optimizePageSpeed`, `optimizeConversionRate`, `runTechnicalSeoAudit`, `runSeoMaintenance`, `refreshStaleContent`, `analyzeCompetitorGaps`, `prospectBacklinks`, `monitorAiVisibility`.

### Plane D — Control & commerce
Clients, approvals, money, health, operators.
Records: `ClientProject`, `ClientDomain`, `PortalStudioProject`, `Approval`, `RevisionThread`, `OperatorDecision`, `CouncilDecision`, `EsignDocument`, `Quote`, `Invoice`, `Expense`, `Receipt`, `Base44Purchase`, `PromoCode`, `SystemAlert`, `SystemHealthScore`, `IncidentMemory`, `RemediationPlaybook`, `AgentPerformance`, `EmployeeAssignment`.
Functions: `notifyApprovalPending`, `notifyApprovalDecided`, `submitRevisionRequest`, `notifyThreadMessage`, `esignPortal`, `sendEsignRequest`, `generateContract`, `generateInvoice`, `create-checkout`, `payments-webhook`, `validate-promo-code`, `pipelineHealth`, `computeSystemScore`, `systemSelfReflection`, `recursiveHardenSystem`, `applySystemOptimization`, `runCouncilDecision`, `architectScan`.

---

## 4. Data model — full inventory

107 entities exist today. Do **not** rebuild all of them on day one. Group them and build in this order:

**Core tenancy (build first, 8):** `User` (built-in), `ClientProject`, `ClientDomain`, `Account`, `Contact`, `Deal`, `Activity`, `Approval`.

**Demand (11):** `LeadSource`, `SourceAdapterRegistry`, `SourceNode`, `ScrapedLead`, `BusinessLead`, `BusinessProspect`, `LeadRelationship`, `DiscoveryRun`, `LeadGenConcept`, `SearchOpportunity`, `PresenceAudit`.

**Build (14):** `IdeaCandidate`, `VisionCortexIdea`, `AutoBuild`, `BuildProject`, `ImplementationPlan`, `ImplementationPhase`, `ValidationPipeline`, `ValidationRun`, `ValidationResult`, `RepairTask`, `RepairJob`, `ProductPackage`, `BuildDoc`, `UniversalBuild`.

**Growth (18):** `SeoPage`, `SeoLaunchKit`, `SeoStandardChecklist`, `RankEngine`, `RankKeyword`, `RankPage`, `RankCitation`, `RankAlert`, `SerpBlueprint`, `Backlink`, `BacklinkProspect`, `DomainPortfolio`, `DomainCandidate`, `CitationDirectory`, `IntentMap`, `WebsiteGenome`, `WebsiteFactoryProject`, `Market`.

**Market & brand (12):** `MarketPricing`, `MarketSeo`, `BrandPack`, `BrandProject`, `MarketingPack`, `WebsitePack`, `TemplateLibrary`, `PromptLibrary`, `ServiceCatalogEntry`, `Industry`, `IndustryDNA`, `TrendingCategory`.

**Commerce (10):** `Quote`, `Invoice`, `Expense`, `Receipt`, `EsignDocument`, `Base44Purchase`, `PromoCode`, `CouponLead`, `CustomerProfile`, `Campaign`.

**Ops & intelligence (20):** `GenerationJob`, `SystemAlert`, `SystemHealthScore`, `SystemOptimization`, `IncidentMemory`, `RemediationPlaybook`, `AgentPerformance`, `EmployeeAssignment`, `OperatorDecision`, `CouncilDecision`, `CapabilityRegistry`, `GeneratorRegistry`, `ProvisioningRecord`, `SandboxEnvironment`, `CanvasStudio`, `PortalStudioProject`, `SimulationResult`, `Experiment`, `ExperimentMetric`, `ArchiveRecord`.

**Long-tail (rest):** `CloneProject`, `Competitor`, `CompetitorInsight`, `BusinessSource`, `AuditRequest`, `AuditEvidence`, `ArchitectProposal`, `CloneProject`, `WalkthroughProject`, `SocialAccount`, `SocialMediaAsset`, `SocialMediaAsset`, `ProposalPackage`, `RevisionThread`, `WebsiteGenome`, `DiscoveryRun`.

### Schema rules
- Every record that belongs to a tenant carries `client_email` **or** is scoped by `created_by_id` in RLS. Pick one convention and never mix.
- Every long-running record carries `status` (enum), `error`, `logs[]`, `current_step`.
- Every generated record stores `prompt_version` and `model` so output can be reproduced.
- Enum fields always carry a parallel `enumColors` array.
- Never store files in a record — store the `file_uri` only.

### RLS baseline
- Owner-or-admin on read/update/delete for anything user-created.
- Admin-only create/update/delete for catalogs, prices, promo codes, entitlements.
- Public read only for content explicitly meant to be public (published SEO pages, marketing content).
- Never authorize on `User.plan`, `has_paid` or `is_verified`. Use `Base44Purchase` or an admin-written entitlement record.

---

## 5. Backend function inventory (~160)

Group by domain; rebuild in this order. Names below are the exact deployed handler names.

**Demand (12):** seedLeadSources, seedSourceGraph, discoverSourcesRecursive, scrapeLeadSources, runDiscoveryScrape, discoverBusinessLeads, validateLeads, scoreLeads, enrichHotLead, scoreSourceQuality, syncLeadsToHubspot, sendLeadDigest.

**Build (18):** visionCortexDiscover, visionCortexValidate, visionCortexProvision, receiveVisionCortexIdea, scoreIdeaCandidate, promoteIdeaToAutoBuild, runAutonomousBuild, processAutoBuildStep, autonomousCodeSystem, generateSystemArchitecture, generateDataModel, generateUiSystem, generateCodeManifest, compileAndVerify, deploySystemBuild, deployAutoBuildSite, verifyDeployment, packageValidatedBuild.

**Validation & repair (8):** runValidationLoop, validatePhase, selfHealBuild, recoverStuckAutoBuilds, recoverStuckProjects, forensicAuditAndHarden, recursiveHardenSystem, websiteQualityGate.

**SEO & ranking (20):** runRankEngine, syncRankings, trackLiveRankings, checkRankAlerts, submitToGSC, bulkSubmitGSC, submitIndexNow, generate-seo-page, buildInternalLinks, buildCitationPlan, autoBuildCitations, trackAiCitations, optimizeAeo, optimizePageSpeed, optimizeConversionRate, runTechnicalSeoAudit, runSeoMaintenance, refreshStaleContent, analyzeCompetitorGaps, prospectBacklinks.

**Market & clone (14):** provisionMarket, generateMarketAssets, generateSeoLaunchKit, cloneAndLaunch, cloneTopSerpCompetitors, autoCloneSerpCompetitors, legalScanClone, generateRebrandPackage, rebrandAssistant, launchDomainPortfolio, autoLaunchAcquiredDomains, discoverHighValueDomains, discoverPortfolioAssets, purchaseDomainViaVercel, purchaseBuildDomain.

**Content & brand (14):** generateStrategy, generateStrategyOptions, generateVision, generateWebsiteContent, generateContentBrief, generateContentTemplates, generateSocialMediaPack, generateVideoPack, generateAdCreative, generateBeforeAfter, generateReviewResponse, generateSchemaMarkup, repurposeContent, enforceBrandVoice.

**Commerce (10):** create-checkout, payments-webhook, validate-promo-code, generateInvoice, generateContract, sendEsignRequest, esignPortal, send-coupon-email, grantStarterAccess, sendOutreach.

**Ops & health (12):** heartbeat, pipelineHealth, getPipelineStatus, getPipelineSignals, computeSystemScore, systemSelfReflection, applySystemOptimization, architectScan, runCouncilDecision, notifyPipelineStep, notifyApprovalPending, notifyApprovalDecided.

**Prompt transformer (1, newest):** transformPrompt — staged (maximize → research → documents), writes `UniversalBuild` + `BuildDoc`.

---

## 6. Workflows (29) and their cadence

Rebuild these as thin orchestrators only. All logic lives in functions.

| Cadence | Workflows |
|---|---|
| Every 5 min | 5-Minute Heartbeat |
| Daily | Daily Lead Engine, Daily Business Lead Discovery, Daily Idea Discovery, Daily SEO Engine, Architect Daily Scan, Vision Cortex Daily Cycle, Rank Engine Daily, Nightly Autonomous Operations |
| Weekly | Weekly Source Discovery, Weekly SEO Maintenance, Weekly Content Distribution, Weekly Price Optimization, Weekly Trending Categories Refresh |
| Event | Clone Approval Trigger, Approval Notification, CRM Auto-Capture, AutoBuild Recovery, Autonomous Pipeline Recovery, Auto Heal Loop, Rank Alert Checker, Citation Builder, Backlink Follow-up Sequence, SERP Competitor Cloner, Auto-Provision Market, Auto-Deploy New Domain, Auto-Launch Engine, Autonomous Build Loop, Clone Pipeline Processor |

**Rule:** a workflow step is `invoke_backend_function` plus a `switch` on the result. Never put business logic in the workflow DSL.

---

## 7. Agents (10)

`chief_architect`, `faultline_autocoder`, `faultline_sentinel`, `lead_engine_orchestrator`, `lead_engine_scout`, `lead_engine_hunter`, `lead_engine_analyst`, `lead_engine_validator`, `lead_engine_diplomat`, `seo_standard_agent`.

Each is a JSON config plus skill markdown files. Give each exactly one job and explicit tool permissions; do not let an agent hold write access it does not need.

---

## 8. Seed data — what to load on first run

### 8.1 Service keyword universe (`SERVICE_UNIVERSE`)
Epoxy/resinous: epoxy flooring, epoxy floor, epoxy coating, garage floor epoxy, epoxy garage, metallic epoxy, epoxy flake, solid color epoxy, epoxy countertop, epoxy table, epoxy resin floor, polyaspartic, polyurea, urethane coating, resinous flooring, industrial coating, industrial flooring.
Polished/stained: polished concrete, concrete polishing, burnished concrete, stained concrete, acid stain, concrete densifier, concrete sealer, sealed concrete, terrazzo restoration.
Decorative: decorative concrete, stamped concrete, concrete overlay, microcement, microtopping, concrete resurfacing, concrete stamping, exposed aggregate, architectural concrete.
Countertops: concrete countertop(s), custom countertop(s).

### 8.2 Default scrape keywords (10)
epoxy flooring, garage floor, polished concrete, decorative concrete, concrete countertop, driveway, patio, concrete leveling, concrete resurfacing, stamped concrete.

### 8.3 Seed source library (Texas set — see enhancement E1)
Facebook groups: DFW Epoxy & Concrete Flooring, Dallas Homeowners & Remodeling, Fort Worth Community Board, DFW Contractors & Subs, Austin Home Improvement & Remodeling, Austin Concrete & Flooring, Houston Homeowners Network, Houston Contractors Referrals, San Antonio Home & Garden.
Craigslist: Dallas Services Wanted, Austin Services Wanted, Houston Services Wanted, DFW Gigs/Labor.
Reddit: r/HomeImprovement, r/Concrete, r/Dallas, r/Austin.
Building departments: City of Dallas, City of Austin, City of Houston permits.

### 8.4 Workbook source registry (national)
Angi, Thumbtack, Houzz, HomeAdvisor, Porch, Yelp, Google Maps, BBB, Facebook Search, Nextdoor, Reddit Home Improvement. Categories: directory, social, forum, marketplace, bid board, permit portal, procurement, property, association.

### 8.5 Default geographies (20, Texas)
Dallas, Fort Worth, DFW, Arlington, Plano, Frisco, McKinney, Irving, Garland, Denton, Austin, Round Rock, Cedar Park, Pflugerville, Houston, Sugar Land, Katy, The Woodlands, San Antonio, New Braunfels.

### 8.6 Search dimensions
SERVICE × INTENT × PROBLEM × PROPERTY × GEOGRAPHY × TIME × PROJECT_STAGE. Time windows: today, this week, past week, recent, 2026, 2025, last month.

### 8.7 Other seeds
`seedCapabilityRegistry`, `seedServiceCatalog`, `seedSeoStandardChecklist`, `seedTemplateAndPromptLibrary`, `seedAiMarketingRoadmap`, `seedImplementationPlan`, `seedSourceGraph`.

---

## 9. Credentials and secrets required

| Purpose | Secret |
|---|---|
| Vercel deploy + domains | `VERCEL_TOKEN`, `VERCEL_TEAM_ID` |
| Supabase provisioning | `SUPABASE_ACCESS_TOKEN`, `SUPABASE_ORG_ID`, `SUPABASE_PROJECT_REF` |
| Payments | `WIX_CHECKOUT_API_KEY`, `WIX_CHECKOUT_SITE_ID`, `WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY` |
| Browser scraping | `BROWSERBASE_API_KEY`, `BROWSERBASE_PROJECT_ID` |
| AI gateway (optional) | `VERCEL_AI_GATEWAY_URL`, `VERCEL_AI_GATEWAY_API_KEY` |
| Internal engine callbacks | `ENGINE_URL`, `ENGINE_API_KEY`, `PACK_SYNC_TOKEN` |
| Inbound webhooks | `VISION_CORTEX_WEBHOOK_KEY` |
| QA accounts | `QA_TEST_EMAIL`, `QA_TEST_PASSWORD` |

Connectors needed: GitHub, Google Search Console, Google Drive, Gmail, Google Sheets, Supabase.

---

## 10. File map and conventions

```
base44/entities/*.jsonc      one schema per entity (never partial)
base44/functions/<name>/entry.ts
base44/shared/*.ts           server-only logic shared by 2+ functions
base44/workflows/*.jsonc     orchestrators only
base44/agents/*.jsonc        agent configs
base44/agent-skills/*.md     agent skills
base44/docs/*.md             this doc and audits
src/pages/*.jsx              routes
src/components/*             focused components (<50 lines each where practical)
src/lib/*                    client helpers
```

Conventions: ESM only, `@/` imports in the frontend, `../../shared/x.ts` in functions, no TypeScript in the frontend, one component per file, literal Tailwind class strings.

---

## 11. Build order — 12 phases with exit gates

Each phase ends with a gate. Do not start the next phase until the gate passes.

**Phase 0 — Skeleton (day 1).** App scaffold, auth pages wired (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa`, `/oauth/consent`), design tokens, layout shell.
*Gate:* a user can register, verify, log in, reset, and log out.

**Phase 1 — Tenancy.** `ClientProject`, `ClientDomain`, `Account`, `Contact`, `Deal`, `Activity` with owner-or-admin RLS.
*Gate:* two users cannot see each other's records, verified by test.

**Phase 2 — Catalogs.** `ServiceCatalogEntry`, `MarketPricing`, `ProductPackage`, `PromoCode` (admin-only writes).
*Gate:* prices resolve server-side; a client cannot alter a price.

**Phase 3 — Payments.** `create-checkout` + `payments-webhook`, entitlement written only after a verified paid order.
*Gate:* a test purchase grants access; a refunded/cancelled order revokes it.

**Phase 4 — Job queue.** `GenerationJob` + `heartbeat` + 5-minute workflow with retries, backoff and dead-lettering.
*Gate:* a deliberately failing job retries, backs off, and dead-letters exactly once.

**Phase 5 — Demand plane.** Seed sources, scrape, validate, score.
*Gate:* 50 real leads land in `ScrapedLead` with a score and a source reference.

**Phase 6 — Build plane.** Idea → spec → architecture → manifest → deploy.
*Gate:* one end-to-end build reaches a live URL with no manual step.

**Phase 7 — Growth plane.** SEO page generation, GSC submission, rank tracking, alerts.
*Gate:* a generated page is indexed and appears in `RankKeyword`.

**Phase 8 — Control plane.** Approvals, revisions, e-sign, invoices.
*Gate:* a client can approve a step and that approval unblocks the next pipeline step.

**Phase 9 — Health.** `SystemAlert`, `SystemHealthScore`, recovery workflows.
*Gate:* killing a mid-flight job self-heals within two heartbeat cycles.

**Phase 10 — Agents.** One agent per job, least privilege.
*Gate:* each agent completes its task and records its run.

**Phase 11 — Polish.** Empty states, loading states, error states, mobile/tablet, audit logs.
*Gate:* every button either works or is removed.

---

## 12. Enhancements to make on purpose

Ordered by impact. Do these instead of copying the current implementation verbatim.

**P0 — correctness**
- **E1. Fix the geography drift.** The seed data is Texas-primary while the business operates from Pompano Beach, FL. Make geography a per-tenant config (`DEFAULT_GEOGRAPHIES` must come from the client record, not a constant), and seed Florida + national on first run.
- **E2. One lead pipeline, one status machine.** `ScrapedLead` → `BusinessLead` → `BusinessProspect` currently overlap. Collapse to one entity with a `stage` enum and keep the others as views.
- **E3. Central idempotency service.** One shared module that every job calls; today it is re-implemented per function.
- **E4. Kill duplicated recovery logic.** `recoverStuckAutoBuilds`, `recoverStuckProjects` and `Autonomous Pipeline Recovery` overlap — one recovery function, one schedule.
- **E5. Every external call gets a timeout and a circuit breaker.** A dead provider must degrade, not hang the queue.

**P1 — operability**
- **E6. A real admin dashboard.** Four numbers that matter (leads today, builds in flight, jobs failing, revenue this month) plus one action each — not 100 flat links.
- **E7. Structured logging with a request id** threaded through every job and workflow, queryable by that id.
- **E8. Prompt versioning table.** Every generated artifact references a prompt version; changing a prompt is a migration, not an edit.
- **E9. Cost ledger.** Track AI credits and external API spend per tenant per job, with a monthly cap that pauses work rather than overspending.
- **E10. Kill switch per plane.** One toggle that pauses demand, build or growth independently.

**P2 — leverage**
- **E11. Make the Prompt Transformer the front door.** Any new capability starts as a maximized goal → research → documents, then gets promoted into a build.
- **E12. MCP-first.** Expose entities and actions over MCP so an external assistant can drive the same records the UI shows. Keep OAuth, never public writes.
- **E13. Sandbox by default.** Every generated site renders in an isolated sandbox before it can touch a live domain.
- **E14. Delete dead surfaces.** Anything that is a "legacy" page, an unused registry, or a view nobody opens should be removed, not migrated.

---

## 13. Failure modes seen in this build (avoid repeating)

1. **Cache/redirect confusion.** Logged-in users were bounced from the public site to the admin app. Always provide an explicit "view public site" escape.
2. **Seed data left as constants.** Geography and keywords baked into source files instead of tenant records.
3. **Approval gates bypassed for convenience.** Any path that can publish or spend without an approval record is a bug.
4. **Silent catches.** Failures that never reached `SystemAlert` were invisible for days.
5. **Duplicate functions.** Three "recover" and two "provision" paths caused conflicting writes.
6. **Agent over-permissioning.** Agents with write access they never used.
7. **Unbounded LLM output stored in one record.** Documents belong in their own entity (`BuildDoc`), not an array on the parent.

---

## 14. Definition of done

The rebuild is complete when all of these are true:

- [ ] A new user can sign up, pay, and reach their dashboard unaided.
- [ ] Two tenants cannot see each other's data (verified by test).
- [ ] One full cycle runs unattended for 24 hours: discover → build → publish → rank → report.
- [ ] Every automation has a manual trigger and a visible last-run status.
- [ ] Every failure surfaces in one alert table with a next action.
- [ ] No secret exists anywhere in the database or the frontend bundle.
- [ ] No page exists in navigation that is a stub or dead end.
- [ ] A new developer can deploy a change in under 10 minutes using this document alone.

---

## 15. What to hand over

1. This document.
2. The entity schemas (export all `base44/entities/*.jsonc`).
3. The function list with the exact handler names in section 5.
4. The workflow list in section 6.
5. The seed lists in section 8.
6. The secrets table in section 9 — values delivered out-of-band, never in this file.
7. A read-only demo tenant with sample data for each plane.
