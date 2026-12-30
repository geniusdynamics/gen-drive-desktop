# 04 · Durable transfers

## Intent journal

Use a versioned JSON envelope containing operation ID, scope binding, drive, source/destination IDs, local file reference and fingerprint, base ETag, operation kind, progress, error category, attempts and due time. Keep credentials and raw exception text out. Pin the originating scope permanently. Journal the intent and pending local projection atomically before acknowledging queued work. Never silently delete local state when offline. Unsupported offline actions remain disabled.

`pending → leased → committed` or `retryDue`, `uncertain`, `paused`, `conflict`, `cancelled`. One live lease per operation; reclaim after crash only after server reconciliation. Unknown types and invalid payloads go to visible quarantine. Pull due rows in deterministic order, serialize writes to one resource and compute total pending count independently of page size. Retry safe transient operations at most five attempts with bounded exponential delay, jitter and `Retry-After`. A terminal failure produces one conflict and no automatic further execution. Never treat a timeout as a negative receipt. Without confirmed idempotency or a deterministic lookup, require manual resolution.

## Upload

1. Resolve the authorized destination including root. For a small file `POST /api/files/upload` multipart with `folder_id`, file stream and explicit collision policy. Validate a 201 `FileDto` receipt before completion. Zero-length files use only a verified supported path.
2. Above 10 MiB use `POST /api/uploads` with `filename`, `total_size`, `folder_id`, optional `content_type` and requested `chunk_size`. Pin the returned `upload_id`, `chunk_size`, `total_chunks` and `expires_at` duration in seconds. Example: 65 MiB at 5 MiB gives 13 chunks indexed 0–12. At 12:00 UTC, 86400 seconds expires the next day at 12:00 UTC; account for clock skew and confirm on resume.
3. `PATCH /api/uploads/{upload_id}?chunk_index=n` with bounded bytes and declared length. Persist acknowledgments transactionally. Confirm checksum algorithm with the server. On restart recheck membership, drive, destination, local fingerprint, session expiry and `HEAD` status (`Upload-Offset`, `Upload-Length`, `Upload-Chunks-Complete`, `Upload-Chunks-Total`). A byte count alone cannot prove which out-of-order chunks exist. Require proof of a contiguous prefix or reconcile before sending.
4. `POST /api/uploads/{upload_id}/complete` once; reconcile `file_id`, `filename`, `size`, `path` and confirmed metadata before promoting. Progress reaches 100% only then. `DELETE /api/uploads/{upload_id}` only for an authorized explicit abort or agreed expiry policy. A switch pauses the old intent. An interrupted finalization stays uncertain until the original organization confirms its state.

## Download and conflicts

Use a scope-private temporary file, safe basename and expected revision. Resume only after revalidating grant, validator and `Range`/`Content-Range`. A 200 instead of expected 206 requires full restart into a new temporary file. Verify bytes, length and available digest before atomic promotion. Never overwrite an existing export without confirmation. On 416, changed ETag or destination collision retain the old file. Present retry, keep both or cancel as appropriate after revalidation. Never automatically overwrite on a stale revision. Reentering A requires fresh authorization plus explicit confirmation of parked writes; B has no access to A's names or progress.
