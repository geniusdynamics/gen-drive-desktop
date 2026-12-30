# Gen Drive Desktop · Execution agreement

**Scope:** planning only. The [intake](workflow-log/decisions/2026-12-29-intake.md) and [architecture §§1–7](https://github.com/geniusdynamics/gen-workspace/blob/main/ARCHITECTURE-DECISIONS.md) govern every card. The draft review covers the planning files. The runbook below requires separate implementation approval.

## Ownership

`tasks.json` is authoritative for work state. Keep requirement rows and finding titles synchronized with the PRD and audit. One task covers one behavior, fewer than 400 changed lines, one gated implementation commit. Split larger work first. Preserve published IDs. Wave completion is a barrier, including when individual prerequisites are complete. At most one dependency installation per wave. Only the integrator changes the ledger and generated reports. Record estimated scope changes, evidence and the owner's approval before widening any card.

Keep upstream clones, reference applications, credentials and user data outside all writes, packaging and staging. Preserve MIT notices and document dependency provenance. Do not copy AGPL source, fixtures or assets. Use synthetic test data and approved public APIs. Never change branding or runtime paths just to clear a planning probe.

## Manual workflow

1. Review `node scripts/prd/prd.mjs status`, `wave P1-W1` and `show <id>`, then verify external readiness. Create `prd/<wave>` from an agreed clean `main` tip; a separate `prd/<id>` worktree starts at the wave tip. Record full SHAs. Avoid branch aliases. Stop on unrelated changes.
2. Write a reproducible failing test before changing production code. Every source change requires a test; a waiver requires prior dated owner approval, gate reason, commit line and log. Keep generated changes reproducible. Run `flutter pub get --enforce-lockfile` in isolated worktrees; use `dart run build_runner build` for generated declarations and review the exact diff.
3. Run `node scripts/prd/gate.mjs task --task <id> --base <wave-tip-sha>`. Use independent verification in another clean worktree. The reviewer must challenge each criterion, replay the regression against base and candidate, inspect ownership, look for stale data, auth bypass and unsafe retries, rerun the gate, and check mergeability. No self-approval. Permit one fix round on `prd/<id>-fix1`, then reverify independently. Further disagreement goes to `review`; a failed gate is `blocked`.
4. Integrate serially in a dedicated clean wave checkout. Apply the approved task as a squash without committing. On conflict or failure stop with the work preserved and record the blocker. Do not reset or force-push. Inspect staged and unstaged files, gate with `--task <id> --base HEAD`, then stage only reviewed paths and commit with the conventional-commit protocol. Use `type(scope): imperative summary [P1-Xnn]` and include requirements, findings, gate evidence, review, waivers and approved widening. Use the authorized author identity.
5. Import a dated independent verdict via `node scripts/prd/prd.mjs verify-import <verdict.json>`. Include `date`, `by`, `tasks[].id`, `verdict`, exact `criteria[].criterion`, `status` and redacted evidence. Only `approve` with every criterion `met` and the integrated SHA earns `done`. Use `set <id> done --commit <sha> --date YYYY-MM-DD`; record in the immediately following ledger commit. `review`, `blocked`, `deferred` require notes; deferral requires owner and target. Missing evidence remains unverified.
6. Regenerate `progress` and `scorecard --write`; append a [wave log](workflow-log/TEMPLATE.md) with results, test failures, gate table, decisions and next step. Run the gate on the complete wave against its actual start SHA. If publication is authorized separately, use one draft PR per wave, mark ready only after verification and merge with a merge commit after required checks. No background publishing.
7. At phase exit run `node scripts/prd/gate.mjs phase --full --base <phase-start-sha>`, require all [seven exits](phases/P1-zitadel-org-switcher.md#exit-criteria) and challenge them independently. Record evidence in `exit_results`, tighten the baseline, regenerate reports, append an exit or failed-attempt log and refresh the handoff. Never sign off with missing live evidence, unresolved debt or unverified Musts.

Automatic `integrate` and `.claude/workflows/` templates are disabled. They require a separate workflow and permissions review. The generic ledger and templates are adapted from the [MIT-licensed PRD Builder](https://github.com/compgeniuses/mrgenius/tree/4cf44289040f4321fb1941ffcff5aa538c036466/prd-builder). Follow the [model policy](workflow-log/decisions/README.md#model-policy) and record failures and handoff changes for review.

## Gate behavior

Use a POSIX shell, Node 24+, Git, Flutter 3.41.7 and Dart 3.11.5. See [reproduction](../audit/2026-12-desktop/evidence/flutter.md). CI checks out full history and evaluates the PR against its base SHA, then preserves the existing formatting, analyzer and test coverage checks. The gate uses only the current package files in fresh temporary copies. No extra sibling checkout is needed to run it.

| Check | Blocking behavior |
| --- | --- |
| G0 | Unresolved base, empty task/PR diff, test deletion, raised or missing baseline metric. Explicit clean `task --base HEAD` without an ID is a smoke run with a visible warning. |
| G1 | Errors or increases in analyzer warnings/infos; unparseable or unsuccessful metric commands fail. |
| G2, G2R | No increase in each individual static and runtime defect count. Raw probes remain red until the corresponding client work is complete. |
| G3, G7 | Run the full Flutter suite and Dart formatting on every invocation, including a clean smoke. |
| G4–G6 | Require accompanying tests for changed source; disallow encoding damage, private identity inputs, object-store hooks and bypass markers in added lines. Review must also cover cases the patterns cannot detect. |
| G8 | Ledger lint, Markdown parity, complete coverage, valid spec anchors, no same-wave prerequisite or unverified completed card. |
| P1–P3 | Strict analysis plus both strict probes must exit zero at phase exit. Native builds, licensed content, server proof and rollback require additional human evidence. |

`node scripts/prd/gate.mjs baseline --update --full` records measurements, never approval. Review every change to scanners, baselines, configuration and workflow. No increasing limits, hiding failures, skipping tests, disabling hooks or editing generated reports. Repeat a flaky test once in isolation, preserve both results and assign a quality card. On interruption leave all work intact, record exact SHAs and outstanding evidence in [LOCAL-HANDOFF.md](LOCAL-HANDOFF.md).
