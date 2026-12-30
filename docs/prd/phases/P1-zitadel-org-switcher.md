# P1 · Zitadel organization switcher

**Ecosystem phase 6 · 8–12 weeks proposed for two engineers and independent verification.** Enable the first isolated multi-organization pilot across five native platforms. Preserve the existing client, MIT notices and user files. No backend work, production migration or publication in this phase plan.

[Audit](../../audit/2026-12-desktop/README.md) · [Specification](../../specs/gen-drive-desktop/README.md) · [PRD](../README.md) · [Ledger](../tasks.json) · [Execution](../EXECUTION.md)

External dependencies: [architecture agreement](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md) and Gen Drive P1 isolation + P2 interop, especially FR-32–37. No cross-repository task IDs in local dependencies. A missing server or owner decision blocks its dependent cards.

## Exit criteria

1. Identity owner confirms both-token claims, public callbacks, membership and revocation against one shared Zitadel instance.
2. GP-1–4 pass on each target, including 100 A → B → A cycles with zero foreign effects and locked recovery of ambiguous v1/v2 profiles.
3. GP-5–6: interrupted 65 MiB uploads and downloads reconcile identical bytes, zero duplicate commits and zero lost intents.
4. GP-7: Drive owners accept versioned fixtures, scoped denials and visitor isolation; all route discrepancies have a reviewed resolution.
5. GP-8: all five OS reports include upgrade, accessibility, credential storage and native callbacks, with Windows STL1011 resolved.
6. node scripts/prd/gate.mjs phase --full passes; prd.mjs check reports zero errors or warnings; every Must has verified evidence.
7. MIT provenance, packaged public inputs, egress and rollback drill pass independent review; no AGPL artifacts, private origins or direct storage access.

## Finding coverage

| Finding | Cards | Probe or evidence |
| --- | --- | --- |
| GD-01 · P0 | P1-A01, P1-C01, P1-A02, P1-C02, P1-U01, P1-Q05 | C02–03 |
| GD-02 · P0 | P1-A01, P1-C02, P1-A04, P1-A05, P1-U01, P1-U02, P1-Q05, P1-Q06, P1-Q07, P1-Q19 | C02–03, native callbacks |
| GD-03 · P0 | P1-A01, P1-A03, P1-A05, P1-A06, P1-A07, P1-U01, P1-A08, P1-U08, P1-Q07 | C05, R07 |
| GD-04 · P0 | P1-D03, P1-A06, P1-A07 | C04, refresh race |
| GD-05 · P0 | P1-D01, P1-D02, P1-D04, P1-D05, P1-A07, P1-D06, P1-U04, P1-Q13 | C06, migration |
| GD-06 · P0 | P1-A06, P1-T03, P1-A07, P1-U03, P1-Q19, P1-Q08, P1-Q09, P1-Q10, P1-Q11, P1-Q12 | Generation race |
| GD-07 · P0 | P1-D01, P1-D06, P1-C09, P1-D07, P1-U05 | Offline denial |
| GD-08 · P0 | P1-T01, P1-T04, P1-T07, P1-U06 | R04–06 |
| GD-09 · P0 | P1-T01, P1-T04, P1-T05, P1-T06, P1-T07, P1-U05, P1-U06, P1-Q19 | R01, transfer replay |
| GD-10 · P0 | P1-A03, P1-Q04, P1-T03, P1-A08, P1-C10, P1-U02, P1-U04, P1-U06, P1-U08, P1-U09, P1-Q13, P1-Q15 | UI and redaction |
| GD-11 · P1 | P1-C03, P1-C04, P1-C09, P1-Q19 | C09–10, R03 |
| GD-12 · P1 | P1-C01, P1-C06, P1-C07, P1-C08, P1-U03, P1-U04, P1-U08, P1-Q05, P1-Q19 | C02, cursor fixtures |
| GD-13 · P1 | P1-T02, P1-T05, P1-C09, P1-U05, P1-Q19 | C08, R01 |
| GD-14 · P1 | P1-C01, P1-C05, P1-T03, P1-A08, P1-C10, P1-U07, P1-Q05 | C11, R02 |
| GD-15 · P1 | P1-Q02, P1-Q14, P1-Q16, P1-Q17, P1-Q18, P1-Q08, P1-Q09, P1-Q11, P1-Q12, P1-Q15, P1-Z01 | Analyzer and widget tests |
| GD-16 · P1 | P1-Q01, P1-Q03, P1-Q06, P1-Q10, P1-Z01 | Windows compiler log |

## Waves and lanes

```text
P1-W1  A01  D01  Q01  C01  Q02
   ↓
P1-W2  A02  A03  D02  C02  C03  Q03
   ↓
P1-W3  A04  A05  D03  D04  C04  C05  T01  Q04
   ↓
P1-W4  A06  D05  C06  C07  C08  T02  T03
   ↓
P1-W5  A07  D06  T04  T05  T06  C09  U01
   ↓
P1-W6  A08  D07  T07  C10  U02  U03  U04
   ↓
P1-W7  U05  U06  U07  U08  Q05  Q06  Q07  Q14  U09
   ↓
P1-W8  Q16  Q17  Q18  Q19
   ↓
P1-W9  Q08  Q09  Q10  Q11  Q12  Q13  Q15
   ↓
P1-W10  Z01
```

Lanes: A Genius ID and session authority; D Drift and local persistence; C Drive contracts; T Transfer and queue lifecycle; U Adaptive interface; Q Quality and platform evidence; Z Serial integration. Close each wave before opening the next. The diagram omits the P1 prefix on card IDs. Status lives only in the ledger.

**Critical path:** A01 → A03 → A05 → A06 → A07 → D07 → U05 → platform acceptance → Z01. Parallel risks: D02/D05 migration and T04/T05 uncertain writes. Review these with a storage specialist. Q01 and Q03 determine Windows viability before device work. Only the integration owner updates the ledger, progress and scorecard.

| Hot file | Exclusive ownership in sequence |
| --- | --- |
| pubspec and lock | Q03 then A04 |
| API endpoints | C02 then Q05 |
| Runtime probe | C03 then T02 then T04 then A08; preserve the seven independent measurements |
| Drift database and generated code | D05 then D06; regenerate from declarations |
| Application and router | A07 then A08 and U09 in later waves |

New tests belong to the corresponding card under a unique path. Coordinate cross-card fixtures in the previous wave. No changes in sibling projects. Keep each card below 400 changed lines; split generated output, additional lint cleanup or platform work before starting if it would exceed that limit. Use a new quality card for each acceptance failure, re-run affected builds and record evidence before closure.

## Task snapshot

### P1-W1 · Decisions and first fixtures

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-A01 | A | Record DR-01 with Genius ID and Drive owners | — | M | Record approved origins, callbacks for all five platforms, audiences, membership source and capability revision. |
| P1-D01 | D | Record DR-02 for legacy data and offline access | — | S | Obtain data-owner limits for retention, offline lease, local protection and revocation. |
| P1-Q01 | Q | Record DR-03 with a reproducible Windows failure | — | S | Record runner, SDK, compiler and exact result including any discrepancy with STL1011. |
| P1-C01 | C | Classify the 24 route discrepancies against Rust and OpenAPI | — | M | Every candidate has caller, method, registration evidence, replacement or disposition. |
| P1-Q02 | Q | Replace placeholder assertions with observed route behavior | — | M | Exercise the actual shell with provider overrides and all current route matches. |

### P1-W2 · Public inputs and typed boundaries

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-A02 | A | Parse the six public settings and reject unsafe inputs | P1-A01 | M | Accept only the six public values with exact issuer and claim keys. |
| P1-A03 | A | Model verified scope and expiring grants in the domain | P1-A01 | M | Scope equality includes issuer, subject, string organization and Drive origin. |
| P1-D02 | D | Inventory unscoped profiles before opening SQLite | P1-D01 | M | Discovery preserves originals and identifies all sidecars without fetching data from a protected tree. |
| P1-C02 | C | Decode Drive config and authenticated capability revisions | P1-A01, P1-C01 | M | GET /api/config validates initialization and supported OIDC before sign-in. |
| P1-C03 | C | Regenerate nested self and authentication DTOs | P1-A01, P1-C01 | M | R03 passes and full.user.id and quota come from the nested record. |
| P1-Q03 | Q | Resolve Windows notification build compatibility | P1-Q01 | M | Release-mode Windows x64 build passes on the supported runner without suppressing STL diagnostics. |

### P1-W3 · Proof, isolation and adapters

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-A04 | A | Implement one-use system browser PKCE transactions | P1-A02, P1-A03, P1-Q03 | L | Use approved public OIDC implementation, S256, exact callback, nonce and state. |
| P1-A05 | A | Verify both tokens and active membership | P1-A03, P1-C02, P1-C03 | L | Reject wrong issuer, audience, signature, nonce, expiry, subject, org, domain or role projection. |
| P1-D03 | D | Store one recoverable credential record per scope | P1-A03, P1-D01 | L | Reopen only complete bound records and fail closed on vault denial or corruption. |
| P1-D04 | D | Resolve private per-scope database and media paths | P1-A03, P1-D02 | M | No relative path opens; equal file IDs under different issuers, subjects or orgs have disjoint safe locations. |
| P1-C04 | C | Map file, folder and drive identity without losing revision fields | P1-C02 | M | Regenerated converters and mappers preserve exact IDs, validators, UTC and flags. |
| P1-C05 | C | Decode share limits and isolate visitor wire data | P1-C02 | M | R02 passes, including nullable limits and has_password; no implicit write grants. |
| P1-T01 | T | Unify queued operation kinds and version the JSON payload | P1-D01, P1-A03 | M | Journal owner, operation ID, payload version, base revision and checkpoint survive JSON replay. |
| P1-Q04 | Q | Redact HTTP and exception diagnostics | P1-A02 | M | Neither logger output nor surfaced error contains a sentinel; correlation ID and safe category remain. |

### P1-W4 · Lifecycle, persistence and reconciliation

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-A06 | A | Fence session admission and retirement by generation | P1-A04, P1-A05, P1-D03, P1-D04 | L | Retirement closes admission synchronously and awaits dependent teardown before activation. |
| P1-D05 | D | Open bound Drift databases and migrate through a recovery manifest | P1-D02, P1-D04, P1-T01 | L | Interrupted v1/v2 migration resumes without duplicate rows; a count mismatch leaves the original locked. |
| P1-C06 | C | Read authorized roots and cursor-paged folder items | P1-C04 | M | Choose an allowed Drive root, honor default_for_user and process two pages in order. |
| P1-C07 | C | Decode search, favorites and recent envelopes | P1-C04 | M | Decode SearchResourcesDto, suggestions and the two /resources feeds without list casts. |
| P1-C08 | C | Adapt photo and trash resource feeds | P1-C04 | M | Keep drive and expiry metadata and process validated next cursors. |
| P1-T02 | T | Validate Drive upload sessions and acknowledgments | P1-C04, P1-T01 | M | R01 passes with a one-day lifetime, server chunk size and exact receipt fields. |
| P1-T03 | T | Separate member, discovery and visitor transports | P1-A05, P1-D03, P1-Q04 | M | At most one refresh per generation; settle each waiter once without credential reuse. |

### P1-W5 · Session integration and transport

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-A07 | A | Bind Riverpod resources and app startup to verified sessions | P1-A06, P1-D05, P1-T03 | L | No Drift handle or worker opens before verification and absolute path resolution. |
| P1-D06 | D | Commit page snapshots and scoped change checkpoints together | P1-D05, P1-C06 | M | Rows and cursor roll back together; new generation swaps only after complete reconciliation. |
| P1-T04 | T | Schedule due work and recover abandoned leases | P1-D05, P1-T01, P1-A06 | L | All three checks pass; retries become due and terminal rows create exactly one conflict. |
| P1-T05 | T | Resume authorized chunks after interruption | P1-T02, P1-T03, P1-A06 | L | Recheck source fingerprint and HEAD before resuming only confirmed progress. |
| P1-T06 | T | Stage and validate partial downloads | P1-A06, P1-T03, P1-D04 | L | Validate length, range and digest before promotion; never overwrite an existing export silently. |
| P1-C09 | C | Enforce conditional CRUD and resolved upload targets | P1-C04, P1-C06, P1-T03 | M | Multipart uploads use the authorized root and validate the 201 receipt. |
| P1-U01 | U | Constrain integrated onboarding to Genius ID | P1-A02, P1-A04, P1-A06, P1-C02 | M | Failed preflight leaves the origin unsaved; valid setup opens the system browser. |

### P1-W6 · User journeys and capability gates

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-A08 | A | Guard GoRouter redirects and retire deep links | P1-A07, P1-U01 | M | Guard all registered routes with live state and exact capability checks; R07 still covers every path. |
| P1-D07 | D | Bind file and folder cache behavior to authorization | P1-A07, P1-D06, P1-C09, P1-T04 | L | Only approved unexpired offline snapshots may be read; revoked data is purged or locked. |
| P1-T07 | T | Dispatch scoped transfers and expose conflict resolution | P1-A07, P1-T04, P1-T05, P1-T06 | M | Replay requires explicit owner confirmation, renewed authorization and a matching source. |
| P1-C10 | C | Gate optional Drive and editor operations | P1-A07, P1-C05, P1-C09 | M | Confirm editor origin and grant before short-lived handoff; no identity token enters URLs. |
| P1-U02 | U | Expose one organization selector in both adaptive shells | P1-A07 | M | Show active name, domain and paused-work warning; cancel before confirmation preserves A. |
| P1-U03 | U | Fence search, recent and favorite results by scope | P1-A07, P1-C07 | M | Old hits and suggestions never reappear; each valid page renders once. |
| P1-U04 | U | Partition photo previews and trash actions | P1-A07, P1-C08 | M | B renders only B bytes and cannot reuse the old memory cache. |

### P1-W7 · Recovery, accessibility and debt removal

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-U05 | U | Connect file browser actions and upload entry points | P1-D07, P1-T07, P1-A08 | L | Route small and large files through verified destinations and the correct transfer path. |
| P1-U06 | U | Surface scoped queue status and recovery controls | P1-T07, P1-U02 | M | Show accurate live counts, delay, offline age and distinct paused, denied and committed states. |
| P1-U07 | U | Isolate member sharing and visitor actions | P1-A08, P1-C10, P1-C05 | M | Only confirmed visitor actions remain; no membership context leaks to the visitor. |
| P1-U08 | U | Restrict secondary pages to negotiated grants | P1-A08, P1-C10 | M | No unauthorized requests or credential-creation controls appear. |
| P1-Q05 | Q | Resolve documented route mismatches and refresh consumer evidence | P1-C01, P1-C10, P1-C09, P1-C07, P1-C08 | M | Reject both drifts and require server approval of the reviewed pin. |
| P1-Q06 | Q | Register desktop callback delivery | P1-A04, P1-Q03, P1-A07 | M | Linux, macOS and Windows accept the registered return once and close pending listeners. |
| P1-Q07 | Q | Register verified mobile callbacks | P1-A04, P1-Q03, P1-A07 | M | Android and iOS accept only registered callbacks with matching pending proof. |
| P1-Q14 | Q | Clear inherited diagnostics in core and data | P1-D07, P1-T07, P1-C10 | M | No remaining warnings or infos in the owned core and data files, no ignore directives or relaxed lint rules. |
| P1-U09 | U | Localize the switch and recovery vocabulary | P1-U02, P1-T07 | M | Expose localized switch and recovery labels with explicit direction and focus semantics. |

### P1-W8 · Diagnostics, live contracts and shared acceptance fixtures

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-Q16 | Q | Remove remaining remote adapter diagnostics | P1-T02, P1-U08, P1-C08, P1-D07 | M | No diagnostics remain in these adapters; no ignore directives, invalid null conversions or changed payloads. |
| P1-Q17 | Q | Remove routing and workspace view diagnostics | P1-U05, P1-U08, P1-A08 | M | Analyzer reports no diagnostics on owned files; navigation, file icons and mounted-state tests pass. |
| P1-Q18 | Q | Remove account and search view diagnostics | P1-U03, P1-U07, P1-U08, P1-U02 | S | No diagnostics remain on these four views; no lint suppression or changed grant behavior. |
| P1-Q19 | Q | Prove the live two-organization contract and shared race harness | P1-Q05, P1-Q06, P1-Q07, P1-U05, P1-U06, P1-U07, P1-U08 | L | Record real test-environment confirmation of both token types, capability and cursor revisions, file and share DTOs and server denials without credentials. |

### P1-W9 · Cross-platform acceptance

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-Q08 | Q | Run the Linux native acceptance matrix | P1-Q06, P1-U05, P1-U06, P1-U07, P1-U08, P1-Q19 | M | Record Linux release build, upgrade, 100 cycles and GP-1–8 evidence including keyring denial. |
| P1-Q09 | Q | Run the macOS native acceptance matrix | P1-Q06, P1-U05, P1-U06, P1-U07, P1-U08, P1-Q19 | M | Record macOS release, sandbox, upgrade, callback, 100 cycles and GP-1–8 evidence. |
| P1-Q10 | Q | Run the Windows native acceptance matrix | P1-Q06, P1-U05, P1-U06, P1-U07, P1-U08, P1-Q19 | M | Record clean release, notification, vault, upgrade, 100 cycles and GP-1–8 evidence without STL1011. |
| P1-Q11 | Q | Run the iOS native acceptance matrix | P1-Q07, P1-U05, P1-U06, P1-U07, P1-U08, P1-Q19 | M | Record signed iOS install, upgrade, Keychain, 100 cycles and GP-1–8 evidence. |
| P1-Q12 | Q | Run the Android native acceptance matrix | P1-Q07, P1-U05, P1-U06, P1-U07, P1-U08, P1-Q19 | M | Record app bundle, upgrade, keystore, verified links, 100 cycles and GP-1–8 evidence. |
| P1-Q13 | Q | Audit provenance, egress and recovery on candidate builds | P1-Q05, P1-U05, P1-U07, P1-Q19 | M | Scan rejects all sentinels and reviews MIT provenance, private URLs and storage egress. |
| P1-Q15 | Q | Verify accessible adaptive state transitions | P1-U05, P1-U06, P1-U07, P1-U08, P1-U09, P1-Q19 | M | Verify focus restoration, screen-reader announcements, 48-pixel targets and 4.5:1 normal text contrast in both layouts. |

### P1-W10 · Evidence and pilot decision

| Card | Lane | Work | Dependencies | Size | Acceptance sample |
| --- | --- | --- | --- | --- | --- |
| P1-Z01 | Z | Assemble the verified pilot decision and recovery runbook | P1-Q08, P1-Q09, P1-Q10, P1-Q11, P1-Q12, P1-Q13, P1-Q14, P1-Q15 | S | Require all five reports, strict gates, approved contract and rollback rehearsal before recommending a pilot. |
