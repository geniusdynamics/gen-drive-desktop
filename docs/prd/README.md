# Gen Drive Desktop · Product requirements

**v1.0 · 29 December 2026 · Genius Dynamics · Draft for owner approval**

[Architecture decisions §§1–7](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md) · [Specification](../specs/gen-drive-desktop/README.md) · [Audit](../audit/2026-12-desktop/README.md) · [Observed server contract](../audit/2026-12-desktop/evidence/drive-contract.json)

| Companion | Purpose |
| --- | --- |
| [Phase plan](phases/P1-zitadel-org-switcher.md) and [ledger](tasks.json) | Sequence, ownership and acceptance |
| [Execution](EXECUTION.md) and [gate configuration](prd.config.json) | Review and evidence rules |
| [Scorecard](SCORECARD.md) and [progress](workflow-log/PROGRESS.md) | Generated delivery and task states |
| [Decision log](workflow-log/decisions/README.md) and [handoff](LOCAL-HANDOFF.md) | Constraints and next authorized step |

## Problem

Today a saved server can start sync before verified sign-in. Tokens, SQLite data and previews have installation-wide identities. An organization switch could display a prior listing or replay a mutation against the wrong session. The test suite passes two shallow checks, while six runtime probes reproduce DTO and queue defects. The client needs an explicit organization lifecycle and a tested Drive contract before a shared deployment.

## Users and goals

The primary user is a member working across multiple customer organizations. Org Admins need appropriately scoped actions; visitors need isolated link access; operators need safe rollout and recovery. [Jobs and contexts](../specs/gen-drive-desktop/README.md#vision-and-scope).

| ID | Outcome | Measure |
| --- | --- | --- |
| G1 | Start a verified session | GP-1–2: valid two-org member succeeds; every invalid proof blocks |
| G2 | Switch without disclosure | GP-3–4: zero foreign effects in 100 delayed A → B → A cycles |
| G3 | Preserve user work | GP-5–6: byte-identical transfer after restart; zero lost or duplicate committed writes |
| G4 | Interoperate with Drive | GP-4, GP-7: agreed consumer fixtures pass; zero unexplained route or DTO discrepancies |
| G5 | Qualify a pilot | GP-8: 5/5 native acceptance reports, zero unresolved blocking diagnostics |

**Non-goals:** changing server policy, adding an identity provider, web support, native mail integration, direct S3/R2 access, copying AGPL code or assets, redesigning branding, editing preserved clones, releasing binaries or migrating customer data during planning.

## Requirements

All cards inherit the shared architecture. One Zitadel instance backs **Genius ID** at `https://id.${ROOT_DOMAIN}`. The deployment dictionary contains eight `GENIUSID_*` keys; only six public settings enter the client. Membership, capability and storage authority remain server-side.

### Functional

| ID | Requirement | Priority | Phase | Spec | Acceptance |
| --- | --- | --- | --- | --- | --- |
| FR-01 | Validate public Genius ID configuration | Must | P1 | [Configuration](../specs/gen-drive-desktop/01-identity.md#configuration) | Six valid keys pass; disabled, private, unresolved, conflicting or secret inputs block startup. |
| FR-02 | Verify deployment before sign-in | Must | P1 | [Discovery](../specs/gen-drive-desktop/01-identity.md#configuration) | Untrusted hosts, missing OIDC and uninitialized Drive leave no persisted origin or password path. |
| FR-03 | Complete native browser authorization | Must | P1 | [Browser](../specs/gen-drive-desktop/01-identity.md#browser-authorization) | Correct S256 callback succeeds once; replay, timeout, wrong state, nonce and callback fail. |
| FR-04 | Validate the active identity | Must | P1 | [Claims](../specs/gen-drive-desktop/01-identity.md#active-organization) | Wrong audience, issuer, subject, project role, organization type or membership blocks both API and local access. |
| FR-05 | Select an authorized organization | Must | P1 | [Organization](../specs/gen-drive-desktop/01-identity.md#active-organization) | Zero, one and two memberships behave distinctly; selecting B triggers fresh authorization and rejects an A result. |
| FR-06 | Rotate and revoke scoped credentials | Must | P1 | [Renewal](../specs/gen-drive-desktop/01-identity.md#renewal) | Ten concurrent 401s cause one refresh; a late callback cannot restore a logged-out session. |
| FR-07 | Retire active work before switching | Must | P1 | [Lifecycle](../specs/gen-drive-desktop/02-session.md#lifecycle) | Delayed A1 success and failure have no effect after B or A2 activation. |
| FR-08 | Gate routes and privileged actions | Must | P1 | [Lifecycle](../specs/gen-drive-desktop/02-session.md#lifecycle) | Direct deep links, Back and admin actions deny missing, stale or wrong grants. |
| FR-09 | Separate secure records | Must | P1 | [Storage](../specs/gen-drive-desktop/02-session.md#storage) | Same subject in two orgs has disjoint credentials; failed rotation leaves no mixed record. |
| FR-10 | Partition Drift databases and files | Must | P1 | [Storage](../specs/gen-drive-desktop/02-session.md#storage) | Equal resource IDs in A and B never share rows, previews, WAL, temporary files or cursors. |
| FR-11 | Upgrade unscoped profiles safely | Must | P1 | [Upgrade](../specs/gen-drive-desktop/02-session.md#upgrade-and-recovery) | Interrupted v1/v2 upgrade preserves unknown work in quarantine and never replays it automatically. |
| FR-12 | Bound offline access | Must | P1 | [Cache](../specs/gen-drive-desktop/02-session.md#cache-rules) | Denied, malformed and expired reads cannot serve stale data; approved offline reads show age. |
| FR-13 | Map typed account and resource DTOs | Must | P1 | [Wire](../specs/gen-drive-desktop/03-drive.md#wire-projections) | Nested identity with nullable username, quota, ETag, hash and drive root survive fixture round trips. |
| FR-14 | Traverse scoped resource pages | Must | P1 | [Wire](../specs/gen-drive-desktop/03-drive.md#wire-projections) | Two-page folder, search, favorites, recent, photos and trash fixtures display once in order; loops stop. |
| FR-15 | Reconcile scoped change checkpoints | Must | P1 | [Cache](../specs/gen-drive-desktop/02-session.md#cache-rules) | A crash commits page and cursor together; expired cursor rebuilds without deleting valid snapshots. |
| FR-16 | Perform authorized file operations | Must | P1 | [Files](../specs/gen-drive-desktop/03-drive.md#files-and-collaboration) | Create, move, rename, replace, preview and delete work on allowed targets; stale writes preserve original bytes. |
| FR-17 | Isolate shares and visitors | Must | P1 | [Shares](../specs/gen-drive-desktop/03-drive.md#files-and-collaboration) | ShareDto without permissions decodes safely; visitor sees no member bearer; revoked link denies access. |
| FR-18 | Negotiate optional features | Must | P1 | [Features](../specs/gen-drive-desktop/03-drive.md#negotiation-and-errors) | Missing capability hides versions, WOPI and unsupported actions; wrong editor origin or revision blocks launch. |
| FR-19 | Persist user intents atomically | Must | P1 | [Journal](../specs/gen-drive-desktop/04-transfers.md#intent-journal) | Nonempty JSON survives restart; offline delete records an intent or remains disabled. |
| FR-20 | Recover retry and conflict state | Must | P1 | [Journal](../specs/gen-drive-desktop/04-transfers.md#intent-journal) | Recover abandoned leases; five failed attempts yield one terminal conflict, never a silent retry loop. |
| FR-21 | Resume uploads under their owner | Must | P1 | [Upload](../specs/gen-drive-desktop/04-transfers.md#upload) | A 65 MiB fixture resumes from confirmed chunks under A only; lost completion never duplicates a file. |
| FR-22 | Resume downloads safely | Must | P1 | [Download](../specs/gen-drive-desktop/04-transfers.md#download-and-conflicts) | Wrong range, digest or ETag leaves the existing destination intact; valid completion matches bytes. |
| FR-23 | Present the switcher in both shells | Must | P1 | [Switcher](../specs/gen-drive-desktop/05-experience.md#switcher) | Keyboard and touch select B, cancel before retirement or return locked on failure; old selections disappear. |
| FR-24 | Show pending, failure and recovery states | Must | P1 | [Feedback](../specs/gen-drive-desktop/05-experience.md#feedback) | Queued, committed, paused, conflicted and quota-denied work have distinct, actionable states. |

### Non-functional

| ID | Requirement | Priority | Phase | Spec | Acceptance |
| --- | --- | --- | --- | --- | --- |
| NFR-01 | Prevent cross-tenant effects | Must | P1 | [Isolation](../specs/gen-drive-desktop/06-quality.md#test-matrix) | Zero foreign rows, requests, local writes, previews or notifications in 100 delayed switches per platform. |
| NFR-02 | Enforce the storage and license boundary | Must | P1 | [Boundary](../specs/gen-drive-desktop/03-drive.md#authority) | Bundle, dependency and egress review finds zero AGPL material, backend credentials or direct storage requests. |
| NFR-03 | Protect diagnostics | Must | P1 | [Feedback](../specs/gen-drive-desktop/05-experience.md#feedback) | Sentinel tokens, paths and names absent from debug, release and notification captures. |
| NFR-04 | Meet native accessibility targets | Must | P1 | [Accessibility](../specs/gen-drive-desktop/05-experience.md#accessibility) | 200% scale, RTL, touch, keyboard and screen reader checks pass on both layouts. |
| NFR-05 | Preserve diagnostic and contract ratchets | Must | P1 | [Release](../specs/gen-drive-desktop/06-quality.md#release) | No raised baseline; strict analysis, suite, format and both probes exit zero at phase exit. |
| NFR-06 | Qualify five native platforms | Must | P1 | [Platforms](../specs/gen-drive-desktop/06-quality.md#test-matrix) | Five clean and upgrade runs, Windows STL1011 resolved with compiler evidence, signed-device callbacks verified. |

## Release plan

```text
Workspace P1–P4 architecture → Drive P1 isolation → Drive P2 interop
                                                       ↓
                           Desktop P1 · ecosystem phase 6 → pilot decision
```

Only [P1 · Zitadel organization switcher](phases/P1-zitadel-org-switcher.md) is local. Plan for 8–12 weeks with two engineers and an independent reviewer after test infrastructure and contracts are ready. The first usable integrated pilot is **P1 exit**. Contract review and isolated fixture preparation can precede live availability. A missing upstream dependency blocks activation.

## Definition of done

**Task:** failing regression first, approved scope, criteria evidenced, independent approval and one gated task commit recorded. **Wave:** reviewed cards closed or owner-deferred with a destination, full diff gate, log, progress, regenerated scorecard and approved merge when publication is authorized. **Phase:** all Musts verified, strict phase gate, every exit challenged independently, five-platform evidence, tightened baseline and signed-off completion log. A planning gate cannot certify delivery.

## Risks

| Risk | Mitigation |
| --- | --- |
| Token hooks, server scopes or route shapes diverge | DR-01 and versioned real consumer fixtures; fail closed until confirmed. |
| Revocation races offline access or queued writes | Session fence, bounded lease, fail-closed defaults and interruption tests. |
| Legacy profile lacks an owner | DR-02, read-only quarantine and authorized recovery with count and digest checks. |
| Windows plugin or OS security integration fails | DR-03 and native build plus device tests before pilot. |
| Concurrent work collides | One owner per file per wave, isolated worktrees and serial integration. |
| A passing metric hides regression | Compare individual ceilings, reject removed metrics and tests, independently replay strict exit checks. |

## Decisions

| ID | Decision required | Due | Task |
| --- | --- | --- | --- |
| DR-01 | Identity and Drive owners: signed registration, callback list, authenticated membership, capability and contract versions | W1 | P1-A01 |
| DR-02 | Data owner: legacy recovery, retention, offline lease and revocation policy; default locked | W1 | P1-D01 |
| DR-03 | Release owner: supported OS/SDK matrix, Windows toolchain and dependency remediation | W1 | P1-Q01 |
