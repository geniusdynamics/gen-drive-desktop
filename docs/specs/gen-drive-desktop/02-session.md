# 02 · Session and persistence

## Lifecycle

`locked → authorizing → verifying → opening → active → retiring → locked`. Riverpod owns the verified session and scoped dependencies. GoRouter listens to state changes, allows only approved public routes while locked, and replaces protected navigation history when retiring. Every repository, Dio request, sync worker, stream, preview, notification and local writer captures scope plus generation. Only the current active generation may commit. Use separate clients for discovery, visitor and member requests.

1. On switch, logout, revocation or origin change atomically retire the generation **before** any await. Blank protected views, stop admission, disable retries, revoke grants where supported and freeze the old queue. Flush a durable checkpoint or record an uncertain operation.
2. Cancel Dio tokens, subscriptions, timers, background tasks and browser callbacks. Await writers, dispose scoped providers, evict images and close Drift. Failure leaves the app locked. Do not delete user exports or silently discard unsent edits.
3. Reauthorize for the target. Open its namespace only after verified confirmation. Recheck generation under the write lock at database commit, file rename, credential rotation, UI publication and toast delivery. A delayed A1 success or error after A1 → B → A2 is stale in both subsequent sessions.

## Storage

Use a versioned, unambiguous encoding of `[issuer, sub, org_id, driveOrigin]` to derive an opaque local key. Verify the stored binding on open. No raw claims as paths; forbid traversal, symlinks escaping the managed directory and OS backup of private material. A and B may have the same subject, drive and file IDs. Keep access/refresh tokens, expiry, revision and session binding in a single versioned secure record per scope with atomic update or recovery journal. Fail locked on unavailable or corrupt secure storage. No plaintext fallback or global `deleteAll`.

Await the private support path. Use one Drift/SQLite database per scope, with isolated WAL/SHM, file and folder metadata, user, queue, conflicts, cursors, thumbnails, partial transfers and offline bytes. Store drive ID with resource keys. Close the handle before eviction; isolate encryption keys and revoke sensitive cached data on deactivation according to DR-02. Revalidate on foreground before painting private content.

## Upgrade and recovery

Inventory legacy credentials, `oxicloud.db` v1/v2 and sidecars, `offline_files` and `thumbnails` without disclosing names. Disable legacy opening and replay. Quarantine unknown owners, request fresh sign-in, and migrate only records with independently verified scope evidence and owner authorization. Never associate by matching email or the first login. Preserve untrusted unsent work in restricted quarantine for an approved recovery procedure. Stage each migration in a new namespace, checkpoint, validate counts and digests and atomically publish a manifest. Restart after each interruption must be idempotent. On mismatch, keep originals inaccessible and restore the prior manifest in locked mode. No automatic destructive repair.

## Cache rules

Cache each validated page, removals and next cursor in one transaction scoped to drive, collection, query, ordering and capability revision. On invalid cursor rebuild into a new generation and swap only after complete reconciliation. No delete on timeout. A network failure may show explicitly stale data only within an approved offline lease; default deny pending DR-02. Revoke or expire the lease on denial, account switch, logout or clock ambiguity. A 401, 403, neutral 404 or malformed body never triggers stale substitution.
