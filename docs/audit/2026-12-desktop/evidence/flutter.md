# Reproduction · 29 December 2026

Linux x64, `94bfec6`, locked dependencies, Flutter stable 3.41.7 (`cc0734ac71`), Dart 3.11.5, Node 26.15.1. Run from the desktop repository with Flutter, Dart, Git and Node 24+ on PATH. The wrapper uses a fresh temporary directory for each run, copies the current package inputs only, runs `flutter pub get --enforce-lockfile` and removes the temporary copy. Use `PRD_OFFLINE=1` only with a complete pub cache. No production database, customer files, live identity provider or real keyring.

```sh
node scripts/prd/client-probe.mjs
node scripts/prd/flutter-check.mjs format
node scripts/prd/flutter-check.mjs analyze
node scripts/prd/flutter-check.mjs metrics
node scripts/prd/flutter-check.mjs tests
node scripts/prd/flutter-check.mjs probe
```

| Measurement | Result |
| --- | --- |
| Static scan | Exit 1: C01 passes, C02–11 fail. [Full result](probe-2026-12-29.md). |
| `dart format --output=none --set-exit-if-changed lib test scripts/prd/runtime_probe.dart` | 128 files, 0 changed. |
| `flutter analyze --no-pub lib test` | Exit 1: 91 issues; e.g. `lib/app_router.dart:1:8` unused import, `lib/core/auth/secure_storage.dart:9:34` deprecated option. 43 diagnostics belong to `test/smoke_compilation_test.dart`. |
| `flutter analyze --no-pub --no-fatal-infos --no-fatal-warnings lib test` | Exit 0 for measurement: **0 errors, 48 warnings, 43 infos**. Fail if totals cannot be parsed or any error occurs. The gate also includes the new diagnostic Dart file in its isolated package. |
| `flutter test --no-pub --reporter expanded` | Exit 0: `All modules compile successfully`, `placeholder test`; `+2: All tests passed!` |
| `flutter test --no-pub --reporter expanded scripts/prd/runtime_probe.dart` | Instrumentation completed; the wrapper's `probe` command returned **1** for six failed assertions below. |

```text
R01_uploadTtl FAIL
R02_share FAIL
R03_nestedUser FAIL
R04_queueJson FAIL
R05_retryVisible FAIL
R06_terminalExcluded FAIL
GoRouter matched 16/16 route templates
R07_routeMatch PASS
```

R01–03 invoke real Dart converters on synthetic projections of the pinned wire shapes. R04 enqueues a nonempty rename using the real sync engine, with offline connectivity and mocked repositories. R05–06 exercise the current database transitions against Drift's in-memory native SQLite executor. R07 instantiates Riverpod and GoRouter and substitutes `fixture` for each parameter; it checks route matching, without invoking redirect guards, builders or network calls. The `runtime` mode emits numeric defect counts for the task ratchet. A crashing harness fails the gate.

To reproduce the pin in a disposable copy with the sibling server checkout:

```sh
node scripts/prd/pin-drive.mjs ../server 2f786656e7fe17071264ed5a61039e21b9f5a9c0 9b8b9e5346c71d13bb4027684fcbb8de1649fdf30dfb3fc47998a3a93b93c3c5
```

The excerpt records paths, methods and 15 schema projections from `resources/gen/openapi.json` v0.10.1. Change the pin only after comparing typed consumer fixtures and reviewing the upstream digest. Server deployment, OS integration and Windows diagnostics require separate runs. The inherited Windows report comes from the project handoff; a local MSVC log was unavailable.
