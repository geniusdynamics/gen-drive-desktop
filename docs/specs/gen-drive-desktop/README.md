# Gen Drive Desktop · Native client specification

**1.0 · 2026-12-29 · Draft · Genius Dynamics** · [Product requirements](../../prd/README.md) · [Architecture §§1–7](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md)

## Vision and scope

A member of two customer organizations can identify the active organization, transfer files and return to interrupted work on macOS, Linux, Windows, iOS or Android. Local P1 is ecosystem phase 6. Activation follows the Drive phase 5 contract: P1 identity/isolation and P2 interoperability, especially FR-32–37. The [compatibility baseline](03-drive.md) links the observed server wire contract. Existing native features and MIT notices stay intact. Web, mail, a new sync protocol, storage administration, server policy changes and direct infrastructure access are excluded.

| Audience | Primary job | Context |
| --- | --- | --- |
| Member, including a consultant with A and B | Choose an organization, browse, upload and resume safely | Daily, laptop and phone |
| Org Admin | Use only the current organization's delegated actions | Periodic, both layouts |
| Visitor | Follow one approved share without borrowing member grants | Occasional link |
| Operator and release engineer | Configure public registration and certify upgrade, recovery and revocation | Per rollout |

## Principles and vocabulary

1. One customer = one Zitadel Organization. The **active organization** is the verified `org_id` string, never an email suffix. The **subject** is `sub` within exact `iss`.
2. A **scope** binds issuer, subject, organization and approved Drive origin. A **generation** is a fresh local session lifetime; two arrivals in A have distinct generations.
3. A **drive** is an authorized server collection within a scope. A **root** is its `root_folder_id`. A **capability** is a server-confirmed operation plus policy revision; the server rechecks every grant.
4. A **checkpoint** records the last committed page or confirmed bytes. An **intent** is a durable, individually identifiable user mutation. A **conflict** blocks automatic dispatch pending resolution.
5. A **cache** is a revocable read model. A deliberately exported user file lies outside cache cleanup. An incomplete or unverifiable read must never be interpreted as an empty authoritative result.

## Documents and targets

| Specification | Observable result |
| --- | --- |
| [01 · Genius ID](01-identity.md) | One public issuer; no alternate sign-in or conflicting claim accepted |
| [02 · Session and persistence](02-session.md) | Zero foreign reads, writes, previews or credentials across switches |
| [03 · Drive contract](03-drive.md) | Typed projections, scoped pages and errors; unsupported operations unavailable |
| [04 · Transfers](04-transfers.md) | Zero lost intents or duplicate commits in interruption tests |
| [05 · User experience](05-experience.md) | Both shells expose the same verified organization and controls |
| [06 · Quality](06-quality.md) | All five platforms pass the same acceptance matrix |

Local source and upstream contract reviewed 29 December 2026. Design references: [native applications RFC 8252](https://www.rfc-editor.org/rfc/rfc8252), [PKCE RFC 7636](https://www.rfc-editor.org/rfc/rfc7636), [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html), [HTTP semantics RFC 9110](https://www.rfc-editor.org/rfc/rfc9110). Installed IdP hooks, callbacks, membership responses, version endpoints and device behavior remain unverified until acceptance runs.
