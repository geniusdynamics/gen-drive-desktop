# 03 · Drive contract

## Authority

Compare the server PRD (FR-32–37) and interoperability spec with the [observed v0.10.1 metadata](../../audit/2026-12-desktop/evidence/drive-contract.json) and its [pinned OpenAPI source](https://github.com/geniusdynamics/gen-drive/blob/2f786656e7fe17071264ed5a61039e21b9f5a9c0/resources/gen/openapi.json). The pin covers 207 paths. Validate verbs, parameters, headers, generated DTOs, handler behavior and signed-in fixtures against the approved revision before updating it. Rust routes can exist outside OpenAPI. Reconcile all 24 candidates with the API owner; retain tested compatibility paths only. Add explicit evidence for documented exceptions.

Use authorized Drive REST for this client. A supported WebDAV client path is limited to authenticated CRUD under the approved file mount. Drive alone accesses object stores, PostgreSQL, chunk deduplication, compression and storage credentials. Never consume S3/R2/Azure URLs, even presigned, or enumerate `/webdav/orgs/{org_id}/_system/`. No direct Inbuxa access or provider override.

## Wire projections

Paths relative to `/api`. Require fields by schema; preserve string IDs, nullability, UTC timestamps and numeric sizes. Map decode failures to a visible contract error. Regenerate `*.g.dart` via build_runner. Keep typed domain entities independent of transport JSON.

| Operation | Current shape and required behavior |
| --- | --- |
| `GET /auth/me`, `POST /auth/refresh`, `POST /auth/oidc/exchange` | `SelfUserDto.full.user` has public identity, nullable username and native role `owner`, `admin` or `user`. `full` carries active/quota fields. `AuthResponseDto.user` wraps that self record; preserve `token_type` and seconds `expires_in`. Legacy exchange accepts `code`; this alone supplies no Genius ID membership proof. |
| `GET /drives`, `GET /folders`, `GET /files` | Arrays. Choose authorized `DriveDto.id` and `root_folder_id`; respect `default_for_user`, quota and caller role. Include `FolderDto.drive_id`, ETags, `tree_modified_at`, `FileDto.content_hash`, favorite/shared flags and provenance. |
| `GET /folders/{id}/resources` | `items[].resource_type` selects the typed `resource`. Continue with opaque `next_cursor` until absent; reject loops. |
| `GET /favorites/resources`, `/recent/resources`, `/photos/resources`, `/trash/resources` | Distinct item metadata in cursor envelopes. Trash includes drive, `trashed_at` and expiry. Preserve page order, clear stale filters and isolate thumbnails. |
| `GET /search`, `/search/suggest` | `SearchResourcesDto.items`, `next_cursor`, `total`, `query_time_ms`; suggestions in `suggestions`. Ignore late query results. |
| `GET /files/recent-changes` | Cursor page of `FileChangeItemDto` including `changed_at` and `resource`. Confirm tombstone and checkpoint semantics with the server before enabling incremental deletion. |

## Files and collaboration

`POST /folders` creates a folder. `GET /files/{id}/metadata`, byte `GET /files/{id}`, thumbnail `GET /files/{id}/thumbnail/{size}`, `PUT /files/{id}/content`, `PUT /{files|folders}/{id}/{move|rename}` and `DELETE /{files|folders}/{id}` require current grants. Prevent cross-drive or cross-organization moves unless explicitly authorized within the same organization. Only issue conditional replacements when supported; preserve both versions on conflict.

`GET/POST /shares` returns a list/single `ShareDto`; `GET/PUT/DELETE /shares/{id}` accesses one grant. Use `item_name`, `has_password`, timestamps, `access_count`, `download_count`, nullable `max_downloads`. Absence of a permissions map never grants write. `GET /s/{token}` and `POST /s/{token}/verify` use an isolated visitor client. Confirm actual download semantics before exposing a link; redact capability paths. No inherited bearer or cache writes from visitors.

## Negotiation and errors

Drive FR-33 capability revision, membership source and signed cursor lifecycle require agreement (DR-01). Gate versions and conditional restore on FR-34. `GET /wopi/editor-url?file_id=…&action=…` returns `editor_url`, `access_token`, `access_token_ttl`; if approved, verify editor origin, preserve view-only grants and pass only the short-lived launch credential through the supported secure handoff. Hide absent features, including unsupported admin, batch, dedup, playlist and device actions. A server refusal is authoritative.

Use 401 for one verified renewal, 403 for denied action, neutral 404 for unavailable resource, 409/412 for conflict, 416 for invalid range, 507 for quota, 429/503 for bounded retry honoring `Retry-After`. For 429 at 30 seconds, do not dispatch at 29 seconds. Never blindly retry a consumed stream or an ambiguous mutation. Unknown status or schema blocks dependent writes.
