# VOYLME MASTER — R3 change proposal and release control
**Date:** 2026-12-26 (UAE) | **Status:** owner directives recorded; scope, precise screen map, launch plan and proposed additions pending review. This is an additive governance file, not a silent replacement of approved Master files.

## 1. Source of truth and reconciliation
Reviewed: repository [VOYLME_MASTER.md](https://github.com/sherifsamir-lgtm/voylme/blob/dev/r2-experience/voylme-web/VOYLME_MASTER.md) (218 lines, original retained); Consolidated Master Study, 26 Nov (owner-private file) (20 pages); Final Business and Execution Plan, 26 Nov (owner-private file) (34 pages); R2 Codex checkpoint (owner-private file); current source code and prior ticket decisions. Library sources are owner-private; no private financial data is reproduced here. Exact historical Rocket MASTER_SPEC and standalone 020_FLIGHTS.md/reference image were not available in this checkout; their requirements are recovered from prior documented decisions, not claimed as file verification. Retrieve them when available to reconcile further.

Current repository: sherifsamir-lgtm/voylme; active development branch dev/r2-experience; verified baseline 90ed81a295578e3fd48422e67ec9d9af98727314; main baseline d395cd19612c59f11da1e359b528679de22b64e7. Local staged tree matched the preceding remote implementation; use current remote branch rather than stale local HEAD. No production release, no purchases, no live customer data touched.

### Decisions explicit as of 26 December
- Global commercial product, not a private operations tool; build for revenue, trust, security, accessibility, internationalization and scale.
- Dark only, English first, Arabic RTL next; retain approved burgundy #580827 and original logo. Wingly bear retained with CC BY 4.0 attribution; do not copy its brand/interface. Existing approved design references retained.
- GitHub + source code + Codex is the authoritative design/engineering workflow, with no hard dependency on Figma or paid tooling. User approval before any spending, substantive scope changes or production release. Preserve work across tools.
- Responsive mobile-first, real high-density assets; desktop independently tuned. One shared business and design foundation; public website may follow the mobile-oriented experience, no separate rebuild.
- Interactive Character Assistant, Interactive Digital E-Ticket, analytics, reports, security, bank settlement / reconciliation required in product scope; four permitted future card/wallet methods: Visa, Mastercard, Apple Pay, Google Pay.
- Aim for 2027 design awards as an ambition, not a promise. Target 1 January 2027 as an accelerated preview milestone, conditional on readiness.
- No change to old source files, no old approved asset deletion, no false live functionality.

### Master change register
| Earlier rule / decision | Keep / change | Proposed reconciliation |
|---|---|---|
| November plan: manual-first with optional AI, shared My Trip Builder | KEEP / improve | AI companion prominent, yet every task has manual/touch/keyboard alternative. Affiliate-first is viable monetisation rail, not a flat list of links. |
| Six-sector vision | KEEP | Flights, Stay, Mobility, Marine, Activities, travel-related Services. Historic homepage order Flights > Hotels > Cars > Marine > Activities > Services is preserved as proposed navigation; commercial pilot sector chosen only after supplier/demand validation. Visa products excluded pending explicit change and licensing; no unrelated services. |
| July homepage light/white design, legacy Hero and roadmap | MODIFY — user dark directive | New experience dark only. Preserve approved old logo, assets and legacy homepage as reference; no unapproved erasure. Hero/design changes and new tokens require visual approval. |
| July Termux-only steps and Vercel | MODIFY — user Work/Codex directive | GitHub source, reproducible Linux/local build, free-first deploy candidate, inspect branch & diff; keep Termux safety only when using that environment. Do not use Vercel Hobby for commercial production. |
| Prior code called flight booking complete | CORRECT STATUS | Existing UI routes are prototypes; verified payment/supplier confirmation is absent, so not commercially complete. |
| Legal, supplier, demand, funding and operational release gates | KEEP — no override by January date | Internal / invited demo may proceed separately; commercial pilot only after gates pass; no direct payments until permissions and PSP onboarding. |
| Payment choices broader in legacy page | MODIFY — current directive | Only Visa, Mastercard, Apple Pay and Google Pay in approved VOYLME checkout; remove or disable PayPal, Amex, proprietary stored-value wallet and installment methods from new checkout. Provider-hosted payments in affiliate flow remain provider-controlled; explicitly disclose this. |
| 2027 award-grade quality | ADD | Measurable quality and market benchmark; no award claim or registration fees without approval. |
| Master report and financial models | KEEP | Baseline assumptions preserved; no unverified revenues, booked GMV is not cash, actuals tracked separately. |

## 2. Actual findings / blockers (source review, not exhaustive penetration test)
- P0-001: `voylme-web/app/flights/payment/page.tsx` collects card data in React state and simulates payment with a timed redirect; no verified payment processor. Do not expose this route in any public launch; replace with a clearly non-payment demo or approved PSP-hosted checkout. No PAN/CVV in VOYLME forms, logs, persistent storage or analytics.
- P0-002: `voylme-web/app/flights/confirmation/page.tsx` derives dummy booking reference/ticket number via client inputs and includes default passenger/seat/gate values. It must NOT imply a real booking, official boarding pass or payment success. Restrict legacy path, mark specimen, remove real-looking defaults from preview, require verified data for confirmed tickets.
- P0-003: supplier API/affiliate production approvals, legal classification (including existing licence scope), processor merchant eligibility, bank payout onboarding, and demand data not verified. No customer funds, bookings or assumptions about authorisation.
- P0-004: no production auth/RBAC, reconciliation backend, or comprehensive security audit verified. No real customer data in preview. Require secure architecture, access tests and incident/rollback plan before commercial launch.
- P0-005: no production app-store distribution evidence; provider quotas and native publishing requirements are constraints. No spend without approval.
- P1-001: Wingly source mascot extracted at 330x400. Exact character licensed but asset is too low-density for all target sizes; request/export high-resolution or source layers from same allowed design, verify rights; no claim that upscaling restores detail. No Figma dependency; source assets, attribution and tokens committed, local SVG/CSS/bitmap tooling as applicable.
- P1-002: current preview voice control exists but microphone capture/response is not tested end-to-end; no integrated real AI or supplier data. Browser support/permissions and external AI costs must be checked.

## 3. Screen register / measurement
Logical screens (including user-facing and admin), not URLs, duplicated platform layouts or dialog variants. All names, priorities and total are planning proposal; refine only with versioned changes. B=preview target new; V=preview target, verified as functional prototype panel in R2 browser tests; BL=preview target with legacy implementation needing safe rebuild; L=legacy route/UI exists but not releasable; P=post-preview planned, not verified.

| Module | Planned screens |
|---|---:|
| Foundation / navigation | 10 |
| My Trip Builder / companion | 12 |
| Flights | 12 |
| Stay / accommodation | 7 |
| Mobility | 6 |
| Marine | 6 |
| Activities | 6 |
| Travel services (travel-related only) | 5 |
| Bookings, tickets & transactions | 12 |
| Account, trust & help | 9 |
| Business administration | 18 |
| **Total** | **103** |

**Baseline counts:** 16 preview targets; 3 verified functional prototype views (3/16 = 18.75% preview functional-view coverage; 3/103 = 2.91% planned-screen coverage). No screen verified end-to-end against production acceptance = 0/103 production-complete; not equivalent to overall engineering % or commercial readiness. 10 route files exist on the current code tree including 2 discovery/journey previews and 8 older routes; routes != screen count. 27 parser and trip validation tests passed at R2; desktop/mobile browser evidence present. Do not inflate completion from existing UI.

| ID | Screen | Status |
|---|---|---|
| CORE-01 | Welcome / onboarding | P |
| CORE-02 | VOYLME home / travel companion | B |
| CORE-03 | Manual search hub | B |
| CORE-04 | Service directory | B |
| CORE-05 | Destination discovery | P |
| CORE-06 | Currency & display settings | B |
| CORE-07 | Notifications inbox | P |
| CORE-08 | Saved destinations / offers | P |
| CORE-09 | Consent preferences | P |
| CORE-10 | Offline / unavailable recovery | P |
| JRN-01 | Plan with companion | V |
| JRN-02 | Editable trip brief | V |
| JRN-03 | Journey readiness checklist | V |
| JRN-04 | Voice companion / permission controls | P |
| JRN-05 | Itinerary timeline | B |
| JRN-06 | Trip route map | P |
| JRN-07 | Trip budget and cost breakdown | B |
| JRN-08 | Compare generated trip alternatives | P |
| JRN-09 | Shared trip / collaborators | P |
| JRN-10 | In-trip assistance dashboard | P |
| JRN-11 | Airport guidance / wayfinding | P |
| JRN-12 | Trip recap / feedback | P |
| FLT-01 | Flight search | BL |
| FLT-02 | Flight results | L |
| FLT-03 | Flight filters / sort | P |
| FLT-04 | Flight details / fare options | L |
| FLT-05 | Reprice / availability changes | P |
| FLT-06 | Fare / baggage rules | P |
| FLT-07 | Passenger details | L |
| FLT-08 | Seat map / seat selection | P |
| FLT-09 | Baggage & extras | L |
| FLT-10 | Review flight selection | P |
| FLT-11 | Flight status / disruptions | P |
| FLT-12 | Airline check-in handoff | P |
| STY-01 | Stay search | B |
| STY-02 | Stay results | P |
| STY-03 | Stay filters / map | P |
| STY-04 | Property details | P |
| STY-05 | Room and rate selection | P |
| STY-06 | Stay review / provider handoff | P |
| STY-07 | Stay reservation management | P |
| MOB-01 | Mobility search / transfer type | P |
| MOB-02 | Car / transfer results | P |
| MOB-03 | Vehicle / transfer details | P |
| MOB-04 | Rental extras & requirements | P |
| MOB-05 | Mobility review / provider handoff | P |
| MOB-06 | Rental / transfer management | P |
| MAR-01 | Marine search / departure | P |
| MAR-02 | Vessel / voyage results | P |
| MAR-03 | Vessel / operator detail | P |
| MAR-04 | Group, itinerary & safety requirements | P |
| MAR-05 | Marine review / provider handoff | P |
| MAR-06 | Marine reservation management | P |
| ACT-01 | Activity search / destination | P |
| ACT-02 | Activity results / filters | P |
| ACT-03 | Experience detail | P |
| ACT-04 | Date, participant & option selection | P |
| ACT-05 | Activity review / provider handoff | P |
| ACT-06 | Activity reservation management | P |
| SVC-01 | Travel services catalog | P |
| SVC-02 | Service search / eligibility | P |
| SVC-03 | Service details / disclosure | P |
| SVC-04 | Service review / provider handoff | P |
| SVC-05 | Service order / support | P |
| BKG-01 | My bookings / status overview | P |
| BKG-02 | Unified order review | P |
| BKG-03 | Provider handoff / responsibility disclosure | B |
| BKG-04 | Payment checkout | L |
| BKG-05 | Pending / failed payment or confirmation | P |
| BKG-06 | Booking confirmation summary | P |
| BKG-07 | Interactive Digital E-Ticket / confirmation specimen | BL |
| BKG-08 | Airline-issued boarding pass import / view | P |
| BKG-09 | Change / cancel booking | P |
| BKG-10 | Refund status / dispute support | P |
| BKG-11 | Receipt / invoice | P |
| BKG-12 | Travel documents / export / share | P |
| ACC-01 | Sign-in / account registration | P |
| ACC-02 | Account recovery / verification | P |
| ACC-03 | Profile & traveler preferences | P |
| ACC-04 | Privacy / data rights | B |
| ACC-05 | Terms & affiliate disclosures | B |
| ACC-06 | Help center / contact | B |
| ACC-07 | Support case details | P |
| ACC-08 | About VOYLME | P |
| ACC-09 | Account security / sessions / deletion | P |
| ADM-01 | Executive analytics dashboard | P |
| ADM-02 | Funnel / conversion analytics | P |
| ADM-03 | Users / cohorts / devices / countries | P |
| ADM-04 | Destinations and sector performance | P |
| ADM-05 | Supplier onboarding / approval registry | P |
| ADM-06 | Supplier health / price freshness | P |
| ADM-07 | Bookings / cancellations / no-shows | P |
| ADM-08 | Order detail and support exceptions | P |
| ADM-09 | Gross commission / payout status | P |
| ADM-10 | Payments, refunds & chargebacks | P |
| ADM-11 | Bank payout reconciliation | P |
| ADM-12 | Currency / tax / invoice reporting | P |
| ADM-13 | Cost, contribution and net margin | P |
| ADM-14 | Finance exports / period close | P |
| ADM-15 | Support operation / escalation | P |
| ADM-16 | Role management / audit trail | P |
| ADM-17 | Security / privacy / incident operations | P |
| ADM-18 | Usage, quotas, release readiness and design QA | P |

Every screen tracks specification, design signoff, implemented UI, functional test, responsive/accessibility test, relevant integration/security test, release acceptance. Completion = accepted screens / current agreed denominator; report design and prototype coverage separately. Maintain separate blocker register, tests passed/failed/skipped, planned vs actual work, changes, evidence links and dates. Report after each completed batch; no invented daily completion. Changes to scope or denominator logged before updating rates.

## 4. 1 January 2027 accelerated milestone (conditional, 6 calendar days from 26 Dec)
PWA-style, responsive English invitation-only local or test-host preview; installable only after manifest, service worker and device testing pass. No direct payments, no real tickets, no claiming live inventory. Even referral links and public marketing require approved supplier/disclosure/licensing gate. Check no private data. No promise of a launch before quality gate.
| Date | Target batch | Exit evidence |
|---|---|---|
| 26 Dec | Master reconciliation, register, audit, freeze candidate preview | Baseline and blockers recorded |
| 27 Dec | Responsive tokens and core/companion UI, approved canonical assets | Mobile & desktop design comparison, density checks |
| 28 Dec | Journey timeline/budget, manual navigation, deterministic command state | Tests, empty states, text/touch fallback |
| 29 Dec | Demo flight/stay flows and interactive ticket specimen (synthetic only) | Honest states, no real-payment/ticket affordance, safe demo |
| 30 Dec | Privacy, terms, support; PWA/host candidate smoke; prototype analytics without PII | Accessibility, responsive, performance & safety checks |
| 31 Dec | One full critical-flow matrix, regression, deployment readiness & rollback | Release/no-release decision and owner permission |
| 1 Jan | Invite-only preview if all gates pass; otherwise retain local preview, list blockers | No commercial claims, no surprise charges |
Full commercial pilot and store launch follow actual legal/supplier/financial/provider and production-security gates. Separate web marketing/site rollout after mobile UX review; shared code/business foundation from start.

## 5. Technical / cost control
- Source-based design system, independently responsive layout at 360, 390, 768 and 1440 CSS px; approved reusable assets and color tokens, typography, spacing, motion, states, icon license and attribution. SVG where appropriate, optimized 2x/3x raster variants, native-resolution evidence captures with deviceScaleFactor=2, srcset; compressed WebP/AVIF where loss acceptable. Verify low-memory Android and iOS; do not equate screenshot pixel count with asset resolution.
- Measured target (not yet tested): WCAG 2.2 AA, keyboard focus, 44px controls and legible contrast, screen reader labels, reduced-motion and mute, no horizontal overflow; modest animation, target p75 LCP <=2.5s, INP <=200ms, CLS <=0.1 under representative device/network; test device-limited UI before release.
- GitHub is canonical; local builds and unit tests first, one batch visual check, one release regression, CI only when meaningful. Cache dependencies; no repeating failed attempts blindly; checkpoint branch, changed files, tests, remaining usage and blocker. Stop paid upgrades; free providers not guaranteed forever. Figma optional visual reference, never an operational dependency.
- Candidate frontend Cloudflare Workers static assets / Pages; runtime and Node/Next compatibility smoke required, no deployment yet. Free worker request limit 100k/day, 10ms CPU/request; static-only requests are free/unlimited under published terms. Avoid Vercel Hobby for commercial use. Portable architecture/container or static export as fallback; commercial terms, database limits, data region and backup feasibility checked before deployment. No claim full Next app works on free Cloudflare as-is.
- Server API + portable PostgreSQL data model, provider adapter contracts for inventory/search/redirect/AI/PSP, no secrets in client. Sandbox first. Free-tier database/provider evaluations prior to choosing; hard service budgets and rate limits, read-only fallback or explicit unavailable state, no automatic charges. External AI/voice and travel APIs may cost money or have restricted rights. No background work assumed when quota stops; checkpoint then continue later with available allowance. No new subscription.
- Native distribution: existing developer accounts status unknown. Google Play registration $25 one-time, new personal accounts subject to 12 testers for 14 days before applying for production; Apple membership $99/year, identity and store review. PWA preview avoids those upfront publishing fees, not native award eligibility or store listing.

## 6. Companion, ticket, interaction
Character assistant state machine: idle, listening (permission/visible indicator), understanding, speaking (subtitle), pointing/walking inside UI, success, error, paused; no screenshot-only implementation. Start 2D source-layer/CSS animation with explicit consent and deterministic commands; exact mascot from approved high-res source if obtainable. Text-to-speech via device capability if available; microphone recognition may be unsupported or remote; consent, non-voice alternatives, no always-listening, easy stop/mute, no stored audio by default. Map transcript to validated intent and permitted typed actions. E.g. "show flights", "show my route", "move here", "stop" changes app navigation or character animation. Show pending actions; explicit user confirmation before external booking/payment/cancel/share; no autonomous money or irreversible action. Real AI behind interchangeable, capped adapter; current parser isn't a live AI service. Validate pronunciation, accessibility, and interruption; advanced lip sync/3D only if verified affordable and performant.

Interactive Digital E-Ticket / Booking Confirmation Ticket: recover prior approved design from legacy confirmation route and historical specification (actual reference image not available here); preserve horizontal ticket silhouette, rounded and cut-out edges, perforation, logo, light destination watermark, small QR, no A4 surround; omit AIRLINE and SCAN AT THE GATE labels per approved history. Rebuild as actual code, not flattened image, responsive dark treatment; PDF/PNG download, print, save/share/calendar/trip/support/check-in actions. For specimen, show visible SAMPLE / NOT VALID FOR TRAVEL, synthetic data only, inert or non-travel QR. Production: only trusted supplier booking data (PNR where provided), verified payment if VOYLME charges, verified supplier confirmation, no fabricated number, gate or seat; signed limited-scope expiring link for status and no private passenger data in URL. Affiliate transactions only when provider supplies verified booking info. Separate airline-issued boarding pass from VOYLME confirmation: passenger checks in via airline, official boarding pass only from authorized airline or user import. Flight status/gate changes sourced and freshness shown; when unavailable say unavailable, no invented airport routing.

## 7. Security, accounting & commercial controls
- Phase-one affiliate: partner checkout, explicit responsibility, tracked click-outs where authorised; do not collect principal, simulate receipt or report affiliate click as paid. Track application/approval/contracts/credentials/production availability separately.
- Later PSP checkout only after legal, commercial and merchant onboarding gates. Stripe UAE candidate supports four requested methods; actual account and device/wallet eligibility verify. Hosted checkout/tokenization, 3DS where applicable, server-side authoritative quote & currency and validated signed webhook, idempotency and replay handling, dual booking/payment state machine (pending/authorized/captured/supplier-confirmed vs failed/cancelled/refunded/disputed), reconcile provider reports. No PAN/CVV. Price freshness and clear fees, cancellation terms, payer explicitly confirms total. Test duplicate, stale quote, callback retry, concurrency, partial failure, refund/chargeback and support escalation. Payment fees not zero: UAE published domestic card example 2.9% + AED 1, international/FX extras may apply; compare written offers and approve prior to engagement.
- Auth/RBAC separate admin/finance/support, MFA, least privilege, encryption TLS/encryption at rest, audit events, protected secrets, secure headers, validated inputs, rate limiting and abuse prevention, logging redaction, backup/restore and rollback drills; access and isolation tests, dependency/SAST/DAST review, zero known critical/high release-blocking security findings. No claim of PCI, GDPR or UAE compliance before assessment. Data minimization, consent, retention/deletion and export, cross-border data map and relevant legal verification, especially PII/passport/voice. Incident and customer support workflows.
- Finance: immutable journal entries and references; money in smallest units plus ISO currency and dated FX; exact fee/tax/refund/chargeback components, audit and period close. Distinguish GMV, gross expected commission, confirmed net commission, paid commission, receipt, merchant proceeds, processor fee, refunds, tax, expenses and contribution/net profit. Partner statement -> matched bookings -> payout -> bank settlement, unmatched variance queue; statement CSV import first (no bank login credentials), authorized read-only bank/API if supported and explicitly approved, no transfers/debits by AI. Separate reconciliation vs collection; accounting/legal treatment verified by qualified adviser before commercial launch. Revenue reports by supplier, channel, destination, sector, country, currency and period; cohort and conversion KPIs, commission accuracy, cancellations/no-shows, user consent and support metrics. Production dashboards protected; preview uses synthetic numbers labeled as such.

## 8. Design-award & competitive review
Apple's 2026 Design Awards categories included interaction, innovation, inclusivity, visual/graphics, delight and fun, social impact. Design toward 2027 without claiming eligibility or win; validate 2027 rules, store presence and submission requirements when published. Original aesthetic and function, not competitor clone: companion interaction is meaningful only if faster/easier, reduced cognitive load, clear prices and responsive on modest devices. Nonexclusive Wingly asset attribution remains required; original VOYLME experience matters.
Official competitor web presence confirmed 26 Dec: Axel (helloaxel.com, flights and hotels, booking, repricing/membership), Mindtrip (mindtrip.ai web + iOS, trip planning/collaboration/bookings, voice and offline in app), Layla (layla.ai, AI planning and human advisors, trip bookings). Earlier master benchmarks Google Flights, Skyscanner, Expedia, Booking.com, Trip.com, KAYAK, TripIt and activities providers; do not assert missing services without current evidence. VOYLME proposed differentiation: one manual/AI trip context across categories, action-oriented character, transparent readiness and budget, verified interactive travel-document hub; not proven unique. At design milestone, inspect current live competitor website/app views on same breakpoints and score 0–5 against 100 weighted rubric: usability/task time 25, original visual craft 20, performance 15, accessibility 15, functional coherence 15, trust/transparency 10. Record test date, devices, screenshots, task outcomes and evidence; no ranking until measured. Then public site rollout and regression across layouts.

## 9. Sources checked (26 Dec 2026)
- https://vercel.com/legal/terms — Hobby only personal/noncommercial.
- https://developers.cloudflare.com/workers/platform/limits/ and https://developers.cloudflare.com/pages/functions/pricing/ — free limits and static requests.
- https://stripe.com/ae/payments/pricing and https://support.stripe.com/questions/which-payments-methods-and-products-are-available-in-the-uae — candidate pricing and UAE methods.
- https://docs.stripe.com/payments/existing-customers — server checkout and webhook fulfillment.
- https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws — data protection; licensing and wider obligations still need authority verification.
- https://developer.apple.com/programs/ and https://support.google.com/googleplay/android-developer/answer/6112435 and https://support.google.com/googleplay/android-developer/answer/14151465 — account fees/conditions.
- https://www.apple.com/ae/newsroom/2026/06/apple-reveals-winners-of-the-2026-apple-design-awards/ — design award criteria reference.
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API and https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition — capability/limitations.
- https://www.gordiansoftware.com/axel, https://mindtrip.ai/what-mindtrip-does, https://layla.ai/about — competitor claims from their official sites.
- Historical master sources, previous ticket decisions and R2 evidence above. All supplier, legal, budget and store claims are conditional on latest written terms. No paid signups, production changes or deployment authorized by this document.
