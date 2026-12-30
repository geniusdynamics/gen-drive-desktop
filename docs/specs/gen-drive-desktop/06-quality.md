# 06 · Verification and rollout

## Test matrix

Run all [GP-1–8](../../audit/2026-12-desktop/README.md#journeys) against a dedicated test tenant pair with equal resource IDs, same-subject memberships and a second subject. Use deterministic clocks, network faults, unique temporary storage and synthetic bytes. Record builds, OS, SDK, contract hash, check name and redacted evidence. Measure 100 A → B → A cycles with delayed successful and failed requests, refreshes, route callbacks, logout and revocation; require zero foreign effects. Test denial of `_system`, private endpoints, direct object-store traffic and unauthorized editor launches.

| Platform | Build on matching host | Additional proof |
| --- | --- | --- |
| Linux | `flutter build linux --release` | Loopback return, Secret Service unavailable, file permissions, suspend |
| macOS | `flutter build macos --release` | Browser return, Keychain denial, sandbox, quit during upload |
| Windows | `flutter build windows --release` | MSVC 14.52 reproduction, supported fix, locked vault, path collisions and notifications |
| iOS | `flutter build ios --release --no-codesign` | Separately test signed install, claimed callback, Keychain lock, termination and resume |
| Android | `flutter build appbundle --release` | Verified app link, keystore invalidation, offline process death and picker grants |

DR-03 records the supported SDK, OS and compiler versions. Use real credential providers and registered callback URIs on each target. A successful build alone never certifies a platform. Keep five results separate. Test at least one prior-version upgrade and a clean profile on each target.

## Release

Task ratchets track analyzer, static and runtime debt. Phase exit requires clean strict analysis, test and format runs, zero outstanding probe failures and a fresh server contract review. Review licenses for code, generated assets, Flutter plugins and transitive native libraries. Preserve the MIT notices. Prohibit AGPL code, fixtures, images, styles and translations; inspect bundles for private inputs, tokens, storage keys and internal origins. Exclude preserved clones from builds and staging.

Exercise the 65 MiB upload, partial download, quota refusal, lost completion response and conflicting rename with a restart. Compare bytes and receipts, count duplicate mutations and prove retention of local unsent work. Roll out to a test pair, then an approved pilot. On any cross-scope observation disable integrated admission, retire credentials, preserve restricted recovery evidence and return to a locked compatible build. Do not reopen unpartitioned databases. No release or migration without owner authorization and independent challenge of each exit result.
