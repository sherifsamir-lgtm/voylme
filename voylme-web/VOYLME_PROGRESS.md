# VOYLME progress — R3-BATCH-001
26 December 2026 | Implementation started after the owner's instruction. Existing Master R3 planning denominator unchanged.

## Verified coverage
- Preview: **8 / 16 = 50.00%**, up from 3 / 16 = 18.75% (+31.25 percentage points).
- All planned screens: **8 / 103 = 7.77%** verified functional prototype coverage. 0/103 production-accepted; no live commerce or supplier proof. These are screen coverage counts, not an engineering-hours or commercial release percentage.
- 33 unit tests passed; final Next.js webpack production build and TypeScript passed. Browser test passed at 1440×1000, 390×844 (DPR 2), 360×780; no horizontal overflow or JS page errors in tested flows. Six route security checks passed. No paid signup or deployment.

| Module | Verified prototype | Total | Coverage |
|---|---:|---:|---:|
| Foundation / navigation | 1 | 10 | 10.00% |
| Companion / trip builder | 5 | 12 | 41.67% |
| Flights | 0 | 12 | 0.00% |
| Stay | 0 | 7 | 0.00% |
| Mobility | 0 | 6 | 0.00% |
| Marine | 0 | 6 | 0.00% |
| Activities | 0 | 6 | 0.00% |
| Travel services | 0 | 5 | 0.00% |
| Bookings / tickets / transactions | 2 | 12 | 16.67% |
| Account / help | 0 | 9 | 0.00% |
| Administration / finance | 0 | 18 | 0.00% |

## Screen evidence
| ID | Functional evidence |
|---|---|
| CORE-04 | Six-category directory; flight/stay planning navigation tested; four unconnected sectors labeled accordingly. |
| JRN-01 | Existing journey companion text extraction / follow-up retained; no live AI. |
| JRN-02 | Editable brief, confirmation, validation, retained intent. |
| JRN-03 | Personal checklist and progress update. |
| JRN-05 | Timeline generated from confirmed brief, same-day ordering, no invented events. |
| JRN-07 | Six categories of user-entered budget estimates, exact minor-unit totals, remaining and over-budget warnings, invalid amount and edit/reset tests. No live fare prices or FX. |
| BKG-03 | Safe provider-handoff preview and explicit transaction-disabled states; no actual provider connected. |
| BKG-07 | Responsive dark interactive ticket specimen; no fabricated PNR, airline status, passenger defaults, barcode or payment. Print/PDF invokes system print; export, actual printer and clipboard behavior not fully verified. |

Flight and stay planning forms are accessible through the directory and shared brief, but FLT-01 and STY-01 are not counted as standalone search screens because they do not provide actual supplier search. All six service verticals currently 0 production-accepted.

## Protection: implemented in this batch
- Replaced deceptive simulated payment/confirmation pages, removed card number/CVV fields and timed success redirect, removed fake booking and ticket number generation. New payment-disabled preview only; no merchant PSP enabled. Original code/design retained in preceding Git history.
- Proxy rejects non-GET/HEAD requests on protected preview routes (405), redirects unsafe legacy flight paths and strips user-controlled payment/confirmation query strings (303), verifies no fake values reflected. Also route-level layouts redirect legacy passenger, extras and result pages independently. Framework internal _rsc is permitted for client navigation; safe pages ignore parameters.
- Protected preview responses apply no-store, no-referrer, nosniff, frame denial/CSP frame-ancestors/base-uri/object-src/form-action, explicit permissions policy and noindex. Tests confirmed expected headers on six route cases. This is a baseline defense, not a full CSP/script policy, auth system, penetration test or certification; production security remains incomplete.
- No actual payment, booking, data collection by the new checkout, bank connection, AI service, or production deployment. P0-001 and P0-002 mitigated for preview only; commercial payment/supplier ticket integration still blocked. P0-003 through P0-005 remain open; full auth/RBAC/MFA, server-side authorization, audit, privacy, backups/restore, legal/supplier/merchant approval, bank reconciliation, error monitoring, HTTPS deployment, penetration tests and native store requirements still pending. P1 high-density mascot source and real microphone/AI tests remain open.
- Legacy home and other non-preview features remain separate; never expose legacy public flow as a released product. Preview does not establish legal or supplier approval.

## Design / QA decisions
Dark English-only journey; original licensed mascot and logo preserved; original ticket silhouette adapted with cut-outs and perforation, responsive stacked ticket on narrow devices, sample label remains inside print card. Desktop timeline/budget are side-by-side; mobile stack. No Light Mode introduced. New styling is a proposal, not final award-level signoff; temporarily illustrative icons from existing dependency pending final asset review. Exact original ticket reference image is still unavailable; destination watermark and verified airline logos deferred, real ticket must remain separate from airline boarding pass. No high-resolution source export of mascot yet. Tests use synthetic data and local server, not actual phone/hardware, voice, external payment or supplier. No claim of complete accessibility/security/performance audit.

## Reproduce
From voylme-web:
- node --experimental-strip-types --test tests/*.test.mjs
- NEXT_TELEMETRY_DISABLED=1 ./node_modules/.bin/next build --webpack
- Run local built server at 127.0.0.1:8738. With Playwright and Chromium available in an existing test environment, run node tests/browser/r3-smoke.mjs. Optional VOYLME_BROWSER_RUNTIME=/absolute/runner/package.json selects existing separate Playwright + @sparticuz/chromium runtime; VOYLME_BASE_URL and VOYLME_EVIDENCE_DIR override local URL and screenshots destination. Do not purchase browser tooling.
- Machine-readable screen register: VOYLME_SCREEN_PROGRESS.json. Browser/HTTP test results: docs/evidence/R3-BATCH-001-browser.json.

## Next execution batch
Core home/manual search/currency screens, then separate flight and stay planning search interfaces with approved provider contracts; no live quotes unless verified. Design iteration, actual high-density source asset recovery, public privacy/support/terms, authentication, audit ledger, supplier approval and payment sandbox are separate gates. No commercial production release or spending without explicit owner authorization and readiness.

# R3-BATCH-002 — 30 December 2026
- Starting commit: `e905553948e4015ba85323f6beb6844282a57e23`. Same branch; independent review routes only.
- **18 / 103 = 17.48%** verified functional prototype coverage (85 partial/unverified). Review target subset **13 / 16 = 81.25%** (3 still incomplete). 0/103 production-accepted. Scope counts logical screens, not release readiness; manual-only supplier forms, shared settings, guest-only registration and user-entered comparisons are not counted as full additional screens.
- New: CORE-02/03/05/08; JRN-04; BKG-01; ACC-03/04/05/06. Eight previous screens retained. See respective scoped evidence in screen register. Six validated service-specific request forms; session-local drafts only, no quote/reservation/payment/PNR. No live AI or external supplier.
- 45/45 unit tests, TypeScript/Next webpack build; new browser smoke tests passed desktop 1440×1000, tablet 768×1024, mobile 390×844 and compact 360×780, including English/Arabic RTL, local avatar preferences, all six manual request forms, comparison, budget and disclosure flows. Previous three-viewport regression and eight HTTP route checks passed. Not an actual-device or microphone/speech playback test.
- Approved 14 character PNGs and previous video preserved byte-for-byte; independent cinematic review 1920×1080, 165 frames, 30 fps, 5.5 seconds, silent captions. Composited generated photographic plate and two derived pose renders (not a live filmed actor/3D rig); proposed seating and luggage poses added separately. Actual facial lip-sync, articulated limbs and accessories motion remain open.
- Original existing logo, hero and six service images reused; six destination photo files in baseline are zero bytes. No guessed replacements. Figma original seated airplane scene and 3D travel icon exports blocked by read quota/seat; no new costs. Existing 3D assets remain undisturbed.
- No commercial publish, paid tools or supplier/payment integration. See R3-BATCH-002 report and JSON evidence for boundaries.
- Standalone local HTML export works from the same React components (tested at 390×844, Home image decoding, Female choice, Stay wardrobe, journey route and embedded MP4 source); browser decoding/audio/hardware microphone not verified. File-origin browser privacy restrictions may limit storage/microphone.
- To test: run existing local server, then `node tests/browser/experience-smoke.mjs`. Standalone HTML export: `node scripts/export-experience-offline.mjs` with local esbuild (or VOYLME_ESBUILD_RUNTIME pointing at its package.json). No hosting required for the HTML. Render: `VOYLME_HOME_FRAME=/absolute/Home-Cinematic-1920.png node scripts/render-cinematic-review.mjs`. Local FFmpeg and Chromium required. Full test evidence is under docs/evidence.
