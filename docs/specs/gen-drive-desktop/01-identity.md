# 01 · Genius ID

## Configuration

One shared Zitadel instance serves Genius ID. The deployment dictionary has eight keys. Supply only the first six to this public client; resolve templates before signing. Validate deployment inputs and packaged assets; never distribute the other two keys or their values.

| Key | Meaning |
| --- | --- |
| `GENIUSID_ENABLED` | `true`; absence or false blocks integrated operation |
| `GENIUSID_ISSUER_URL` | Exact `https://id.${ROOT_DOMAIN}` |
| `GENIUSID_CLIENT_ID` | Issued public registration for `gen-drive-desktop` and environment |
| `GENIUSID_AUDIENCE` | Registered Drive resource audience |
| `GENIUSID_ORG_CLAIM` | Exactly `org_id` |
| `GENIUSID_ROLE_CLAIM` | Exactly `roles` |
| `GENIUSID_INTERNAL_URL` | Server transport only; forbidden on public clients |
| `GENIUSID_CLIENT_SECRET` | Confidential registrations only; forbidden on public clients |

Trust only the provisioned public `https://drive.${ROOT_DOMAIN}` origin. Reject HTTP, userinfo, private bridge names, unapproved redirects, placeholder values, conflicting aliases and issuer changes. Validate TLS using OS roots. Read public `GET /api/config` (`initialized`, `version`, `features`, `auth.oidc.enabled`, `auth.oidc.providers`) before showing sign-in. Fail closed on unsupported config, uninitialized service or missing OIDC. No password, Basic, setup, device polling or app-password fallback in integrated mode.

## Browser authorization

1. Discover `/.well-known/openid-configuration` at the issuer and match issuer exactly. Use a maintained native OIDC implementation and an external system browser. Register callback per platform and environment. DR-01 records actual client IDs, audience and authorized return URIs.
2. For each attempt create an unguessable state, nonce, PKCE S256 verifier and one-shot pending transaction with requested organization, expiry and exact callback. Keep credentials out of route parameters and logs. Accept a callback only once while the matching attempt is active. On cold launch without pending proof, restart. Cancellation, duplicate callback or mismatched origin/state fails locked.
3. Exchange the code with the original verifier and redirect URI. Validate token signatures, algorithms, key rotation, `iss`, `sub`, time bounds, nonce for ID token, ID audience/authorized party and access audience separately. One bounded key refresh on unknown key; no decode-only acceptance. Drive independently verifies each API token. Never send an ID token as bearer or forward a token to another origin.

## Active organization

Both tokens must agree on `sub`, nonempty string `org_id`, verified primary `org_domain`, project- and organization-filtered `roles`, `email` and `email_verified=true`. Preserve leading zeros. Require authenticated Drive confirmation of current membership, provisioning readiness, scope and effective rights. A userinfo-only response, resource-owner ID, org hint, unresolved membership or body-supplied `org_id` cannot authorize access. Gate the installed Zitadel complement-token behavior with real evidence for both token types.

Present only memberships from an approved authenticated source (DR-01). Request `urn:zitadel:iam:org:id:{id}` during a fresh code flow for B. If the browser returns A, a different subject or a revoked B, remain locked. Zero memberships gives an unavailable state; a single verified membership may activate after confirmation. `member` needs resource grants, `org_admin` is local, `super_admin` needs a platform grant and explicit audited target; a string match alone grants nothing.

## Renewal

Use one refresh flight per generation, rotate securely, verify the same identity and current rights, and release each waiting request once. A missing proof, revoked session or second 401 closes access. An old refresh completion cannot rotate new credentials. Invalidate only the retiring scope on logout even if remote revocation fails; retain a redacted revocation outcome. A fresh sign-in is required after suspension, account change or scope switch.
