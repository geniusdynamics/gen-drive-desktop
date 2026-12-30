# Native client audit · 29 December 2026

**Base:** `94bfec66a24adcacc0009d1106793816dbc7c1b0` · Linux x64 · Flutter 3.41.7 · Dart 3.11.5 · planning audit. Paths below are relative to `lib/` unless prefixed by `server/` or identified as repository files. [Static scan](evidence/probe-2026-12-29.md) · [runtime evidence](evidence/flutter.md) · [pinned server](evidence/drive-contract.json).

The app compiles in Flutter tests. A signed-in organization is absent from the lifecycle. The screen can show a local success after a server error, and the queue can strand retries. No shared deployment should depend on this checkout. The scan covers 118 handwritten Dart files and compares 109 endpoint templates with 207 server paths. **24 unmatched templates are review candidates**, including unused symbols and a route registered outside the schema. Findings below separate demonstrated behavior from exposures inferred from source.

## Journeys

Each row is one evaluated step. **Works** applies only to the stated observation; **misleads** indicates an apparent success or unsafe state; **blocked** means the integrated outcome cannot be established. Scope: 10 steps across 8 journeys, 2 work, 3 mislead, 5 blocked.

| Journey | Step | Result | Evidence |
| --- | --- | --- | --- |
| GP-1 | Compile and match the 16 declared route templates | Works | Flutter suite, R07 |
| GP-1 | Connect to a verified deployment and discover Genius ID | Misleads | GD-01 |
| GP-2 | Complete browser callback and validate membership | Blocked | GD-02, GD-03 |
| GP-3 | Switch A → B, reject stale navigation, refresh and previews | Blocked | GD-04–06, GD-10 |
| GP-4 | List folders, search, return offline after access denial | Misleads | GD-07, GD-11–12 |
| GP-5 | Persist a newly queued rename in Drift | Works | R04 reads the inserted row |
| GP-5 | Replay and recover after interruption | Blocked | GD-08–09 |
| GP-6 | Transfer a large file and resume under its owner | Blocked | GD-09, GD-13 |
| GP-7 | Inspect a protected share or privileged action | Misleads | GD-10, GD-14 |
| GP-8 | Certify all five platforms | Blocked | GD-15–16 |

## P0 · Boundary and data integrity

#### GD-01 · The connection screen accepts an unverified origin

`presentation/features/auth/connect_page.dart:35–63,124–137` accepts HTTP, probes `/api/version`, saves the URL, then navigates even on status failure. `core/config/app_config.dart:5–34` builds `/api` without issuer or audience. `/version` **is** registered in `server/src/interfaces/api/routes.rs:241`, despite C02. Use the allowlisted HTTPS origin and `/api/config` (routes:251–256), enforce the six public settings and block unexpected methods. C02–03.

#### GD-02 · The browser flow cannot establish an organization

`presentation/features/auth/login_page.dart:31–37,69–86,154–195` swallows discovery failure, offers credentials and opens an external URL. `data/datasources/remote/oidc_remote_datasource.dart:60–101` expects `/auth/oidc/providers`, a 302 or `url`; the server publishes `auth.oidc` under config and uses `Redirect::temporary` in `server/src/interfaces/api/handlers/auth_handler.rs:1727–1737` (307; annotation says 302 at 1694). `exchangeCode` has no caller. `domain/repositories/auth_repository.dart:4–42` has no PKCE callback or organization selection. Do not reuse a confidential browser flow as native registration. Add single-use PKCE callbacks, verified claims and fresh authorization. C02–03.

#### GD-03 · A stored token can unlock protected navigation

`app_router.dart:54–93` tests token presence; `core/auth/secure_storage.dart:49–55` accepts absent expiry. `domain/entities/auth_tokens_entity.dart:3–24` lacks issuer, subject and organization. `presentation/features/auth/device_login_page.dart:62–75` writes tokens directly. An expired or unrelated credential can reach local screens. Route all login paths through a verified active-session state, blocking until Drive confirms provisioning. C03, C05.

#### GD-04 · Session secrets outlive their context

`core/config/constants.dart:31–36` and `core/auth/secure_storage.dart:13–46` use fixed keys. `data/repositories/auth_repository_impl.dart:74–82,105–117` writes tokens separately and clears only session keys on logout. Desktop toolbar:88 and mobile drawer:109 call this path. An interrupted update can mix sessions; an old refresh can replace a new token. Bind an atomic record to the verified scope and serialize retirement. C04.

#### GD-05 · Drift and local media have shared paths

`providers.dart:94–105` uses an empty path on loading/error. `core/database/app_database.dart:15–49,215–231` opens one `oxicloud.db`, schema v2, with six tables and unscoped reads/clears. `core/platform/platform_info.dart:52–76` defines common cache directories. No tenant discriminator prevents a later account reading old rows. Await support paths, isolate each tuple and quarantine legacy databases and sidecars. C06.

#### GD-06 · Old requests can publish into the new session

`main.dart:10–25` starts sync for a saved server before authentication. `providers.dart:108–125` constructs Dio without refresh/logout callbacks or a close hook. `core/network/interceptors/auth_interceptor.dart:41–50,69–107` uses the current global token and would replay queued requests after refresh. `core/network/interceptors/retry_interceptor.dart:25–58` lacks a write-safety guard. `core/sync/sync_engine.dart:51–87,207–210` stops timers without awaiting in-flight work. Fence retries, DB commits, notifiers and streams by generation before switching. C04–06; no live cross-account exploit claimed.

#### GD-07 · Unauthorized reads and offline deletes can look successful

`data/repositories/file_repository_impl.dart:25–39,90–95` and `folder_repository_impl.dart:26–53,99–104` can serve cache after any list failure and remove local rows offline without recording a server mutation. `presentation/features/file_browser/file_browser_page.dart:113–120` reloads immediately. Revocation or decode failure can look like a normal listing. Require explicit offline status, verified bounded access and an atomic pending intent or a disabled command. C02, C09.

#### GD-08 · Queue serialization and retry state lose work

`core/sync/sync_engine.dart:91–113,156–187` writes Dart map text, then decodes JSON. `core/database/app_database.dart:114–122,149–154` increments retry count while leaving `inProgress` invisible, and selects terminal `failed` rows again. R04–06 reproduced all three with in-memory SQLite. Use versioned JSON and transactional scheduling, lease recovery and a single terminal conflict.

#### GD-09 · Queued transfers have no executable recovery path

`core/sync/sync_models.dart:3–22` names upload/download; `core/database/tables/sync_queue_table.dart:3–36` lists more operations; `core/sync/sync_engine.dart:115–163` dispatches neither transfer. No production `.enqueue(` caller was found. `core/services/chunked_upload_service.dart:41–74` starts at zero and tries cancellation on every exception. Wire durable scope-bound transfers and quarantine unknown outcomes before replay. C07–08, R01, R05.

#### GD-10 · Visible state and diagnostics leak context

`presentation/features/file_browser/file_browser_page.dart:68–99` publishes results after awaits with no generation check. `presentation/features/photos/photos_page.dart:95–98,273–292` caches bytes by file ID. `presentation/shell/desktop/desktop_sidebar.dart:112–119` and `mobile/mobile_drawer.dart:79–87` expose admin links; `domain/entities/user_entity.dart:3–20` models one role. `core/network/interceptors/logging_interceptor.dart:10–30` logs complete URIs in debug mode, including sensitive path/query data. Bind surfaces to scope, enforce capabilities and redact diagnostics. C03, C05. Visible controls alone do not imply server authorization.

## P1 · Interoperability and delivery

#### GD-11 · User and file DTOs drop authority or revision data

`data/dtos/auth/auth_dtos.dart:51–88` expects flat identity; Drive returns `user.full.user` (server `src/application/dtos/user_dto.rs:187–189,265–267`). `data/dtos/files/file_dto.dart:6–17`, `data/dtos/folders/folder_dtos.dart:6–15` and `data/mappers/file_mapper.dart:7–18` drop ETag, drive or hash information and invent timestamps, although `domain/entities/file_entity.dart:11–16` has revision fields. Use typed nested DTOs, regenerated converters and exact mapping. C09–10, R03.

#### GD-12 · Resource feeds and projections diverge

`data/datasources/remote/folder_remote_datasource.dart:34–47` expects `/listing` and separate arrays. Drive returns cursor pages at `/resources` (`server/src/interfaces/api/handlers/folder_handler.rs:625–640`). Favorites:14–15, recent:14–15, photos:20–23 and trash:14–15 in their corresponding `*_remote_datasource.dart` files expect bare paths and lists. Search:16–19 expects a list but `server/src/interfaces/api/handlers/search_handler.rs:235–259` returns `SearchResourcesDto`. Users can miss pages or see stale results. Normalize the envelopes and negotiate optional paths. C02.

#### GD-13 · Upload creation breaks before resume

`presentation/features/file_browser/file_browser_page.dart:124–139` always uses the multipart path. `data/datasources/remote/file_remote_datasource.dart:45–59` omits a null destination; Drive requires `folder_id` (`server/src/interfaces/api/handlers/file_handler.rs:2086–2092`). `chunked_upload_datasource.dart:21–27` parses a string; Drive returns a duration in seconds (`server/src/infrastructure/services/chunked_upload_service.rs:675,690–695`). Resolve roots and use the server receipt and TTL. C08, R01.

#### GD-14 · Sharing assumes unsupported permissions and download behavior

`data/dtos/shares/share_dtos.g.dart:9–26` casts missing permissions to a map. `server/src/application/dtos/share_dto.rs:11–28` supplies counts and limits. `data/datasources/remote/public_share_remote_datasource.dart:24–32,65–69` expects `password_protected` and a separate download route. `app_router.dart:63–90` redirects signed-out visitors. Use `has_password`, distinguish visitor access, and hide unproven operations. C02, C11, R02.

#### GD-15 · Two passing tests do not exercise the member journey

Repository `test/widget_test.dart:4–6` checks arithmetic; `test/smoke_compilation_test.dart:62–75` asserts endpoint literals including stale candidates. Strict analysis reports inherited diagnostics. Add meaningful behavior tests and remove warnings at source, preserving regression coverage. [Flutter evidence](evidence/flutter.md).

#### GD-16 · The Windows build has an inherited toolchain failure

Reported CI failure: `flutter_local_notifications_windows 3.0.0`, MSVC 14.52, `STL1011`. Repository `pubspec.lock:401–408`, `.github/workflows/build.yml:155–170` and `release.yml:140–151` establish dependency and Windows release path. Linux cannot reproduce this compiler diagnostic. Capture a Windows runner log and test a supported plugin/toolchain combination before declaring compatibility. No warning suppression or release bypass.

## Systemic causes and limits

### Source inventory

| Layer | Evidence and current boundary |
| --- | --- |
| Package | Repository `pubspec.yaml:1–32` declares package `oxicloud`, Flutter ≥3.41.0, Riverpod 3.2.1, GoRouter 17.1.0, Dio 5.9.2, Drift 2.30.0, SQLite native libraries and secure storage. `.env.example:2` shows only `OXICLOUD_SERVER_URL`; startup actually reads saved configuration. Repository `LICENSE:1–4` preserves both MIT notices. |
| Core | `core/network/api_client.dart:22–43` composes auth, retry and optional debug logging. `core/network/connectivity_service.dart:10–34` subscribes to connectivity changes but disposes only its controller. `core/platform/platform_info.dart:9–27` distinguishes all five targets. |
| Domain | Seven entities and nine repository interfaces model individual accounts and objects. `domain/entities/user_entity.dart:22–32` computes user quota fractions; no org quota or session generation is part of equality. `domain/entities/file_entity.dart:3–33` carries optional local path, hash and ETag. |
| Data | Nineteen remote data sources, six DTO families and mapper families, nine repository implementations. `providers.dart:130–185` binds shared Dio and database instances. `data/repositories/folder_repository_impl.dart:41–51` caches folders but omits returned file rows on that path. |
| Presentation | `app_router.dart:25–68` registers 16 routes. `presentation/features/search/search_page.dart:58–84`, `shares/shares_page.dart:42–50`, `trash/trash_page.dart:42–60` use repository providers; `playlists/playlists_page.dart:44–49` reads a data source directly. `presentation/shell/desktop/desktop_status_bar.dart:14–16` watches a plain provider of the change notifier (`providers.dart:115–125`); verify pending counts actually repaint. |

The installation-wide lifetime (GD-01–07,10), uncoordinated mutations (08–09), unversioned DTO assumptions (11–14) and insufficient behavior evidence (15–16) determine [work order](../../prd/phases/P1-zitadel-org-switcher.md). `app.dart:12–20` uses MaterialApp.router; `presentation/shell/adaptive_shell.dart:30–38` splits layouts. Secondary clients include settings credentials (`settings_page.dart:45,117`), admin (`admin_remote_datasource.dart:160–181`), playlists (`playlist_remote_datasource.dart:147–158`) and locales (`i18n_remote_datasource.dart:56–83`). All must inherit session scope even when hidden. Audit coverage combines a source scan and targeted tracing, with no live user credentials, server writes, OS callbacks, accessibility run, real-device build or UI rendering crawl. R07 checks matching only. Reproduction and limitations: [commands](evidence/flutter.md).
