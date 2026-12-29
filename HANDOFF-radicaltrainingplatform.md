# HANDOFF — radicaltrainingplatform

> **Project:** `radicaltrainingplatform`  ·  **Default branch:** `main`
> **Scope:** Cross-platform certification study platform — .NET engine, static PWA,
> and the provenance-tracked exam-content corpus with its gates.
> **This file:** `HANDOFF-radicaltrainingplatform.md` — a `HANDOFF-<project>` file. If the project name in this
> filename does not match the work you are doing, you have the wrong handoff.
> **Spec index:** [`docs/OPENSPEC-INDEX.md`](docs/OPENSPEC-INDEX.md)

> Start with [`docs/OPENSPEC-INDEX.md`](docs/OPENSPEC-INDEX.md) for the open
> change packages, and [`docs/CARRY-FORWARD.md`](docs/CARRY-FORWARD.md) for what
> is blocked, deferred, and checked-and-dismissed at the last measured head.
>
> **Continuing the key02/publish work?** The historical `b55ac5ea` head was
> superseded by the 2026-12-26 history cleanup on `main` (current head:
> `2d4c14375fc57b2fac7b836143ae47034506ccf9`, aligned locally 2026-12-29). See
> [Where to resume](#where-to-resume) below; downstream/deployment proof remains
> a separate, still-open step.

For content sprint pickup, use [`docs/SPRINT-PLAN.md`](docs/SPRINT-PLAN.md)
(legacy working list) and the authoritative phase-structured plan at
[`docs/sprints/SPRINT-PLAN.md`](docs/sprints/SPRINT-PLAN.md) (Phase 5 = the
`rtp-beginner-tracks-2026-10` package, Sprints 45–48). Per-spec documents are
under [`docs/sprints/openspec/`](docs/sprints/openspec/) (SPEC-00..SPEC-23).
[`docs/OVERNIGHT-QUEUE.md`](docs/OVERNIGHT-QUEUE.md) is the batched execution
queue format; [`docs/ITEM-HYGIENE.md`](docs/ITEM-HYGIENE.md) documents what the
item gates check and what they cannot say.

## Identity

| Field | Value |
|---|---|
| Remote | `git@github.com:TheArchitectit/radicaltrainingplatform.git` |
| Default branch | `main` |
| Visibility | public |
| Verified head (2026-12-29) | `main` = `2d4c14375fc57b2fac7b836143ae47034506ccf9` (aligned to `origin/main`; `.devgate` bumped to `56e9d82b`, `openspec/slices/` added) |

## What this repo is

A cross-platform certification study platform: a .NET 10 / C# 13 engine
(Core + Avalonia desktop + preserved legacy WinForms), a static HTML/JS PWA, and
a content corpus of practice-question banks whose provenance, review state, and
answer keys are tracked per item and enforced by gates. Exams currently in the
manifest: CompTIA A+ Core 1/2, Network+ N10-009, Nutanix NCA 7.5, Azure AZ-104,
AWS SAA-C03. Release state is `draft-preview` — the released items compile and
are usable as practice material, but no item carries a human source-review date
and the scored-item review gate fails closed; see the README's "What ships
today" for exactly what that means.

This repo also carries the `deploy/rtp-mcp` MCP transport/proxy work
(`deploy/rtp-mcp/proxy.py`, systemd unit, tests) — the source of the
ci-key-surface key-02 publication path that Gateway's Dec 2 wrap-up tracks.

## Where things live

| Path | Purpose |
|---|---|
| `content/exams/<EXAM-ID>/` | Per-exam content: `exam.json` manifest, `questions/`, `lessons/`, `remap.csv` |
| `content/provenance/<EXAM-ID>/Q<n>.json` | **Per-item provenance records** — itemId, objectiveId, author, `assistance`, `rightsBasis`, reviewer/reviewDate, `originalityCheck`, `status`, `automatedReview` |
| `content/provenance/<EXAM>-provenance.json` | Exam-level provenance files |
| `content/review-logs/`, `content/tracks/` | Scored-item review logs; track manifests (`track-aplus`, `track-netplus`, `track-nca`, `track-azure`, `track-aws`) |
| `content-manifest.json` | Generated bundle manifest: `bundleVersion`, `releaseState`, `errata`, `exams`, `legacyBanks`, `tracks`, `provenance`, `files` |
| `content-targets-baseline.json` | Per-objective item-count ratchet (gap analysis §5.4) |
| `errata.json` | Answer-key corrections with rationale + date (checked into the manifest) |
| `NCP-*.md`, `NCM-MCI-*.md`, `NCA-75-Part*.md` | Legacy root banks — parsed directly by Desktop/Legacy, **not** in the PWA bundle; measured as advisories by the hygiene gate |
| `RadicalTrainingPlatform.Core/` | net10.0 engine — no UI deps (dependency rule: UI depends on Core, never reverse) |
| `RadicalTrainingPlatform.Desktop/`, `.Desktop.Tests/` | Avalonia 12.0 app + headless UI smoke tests |
| `RadicalTrainingPlatform.Web/` | Static PWA; study content ships compiled in `js/study-content.js` |
| `RadicalTrainingPlatform.Legacy.WinForms/` | Preserved Windows-only UI (exempt from file-size gate by checked rule) |
| `scripts/` | Content generators and gates (`check-*.py`, `validate-manifests.py`, `generate-study-content.py`, `lint-content.py`) |
| `tests/gates/` | `run_freeze_chain.sh` (the CI gate chain as one command) + fixture runners |
| `docs/sprints/`, `docs/sprints/openspec/` | Authoritative sprint plan + SPEC-00..SPEC-23 per-spec docs |
| `deploy/` | Runner quadlet, `rtp-mcp` proxy, GitHub-App CI auth and runner-rebuild runbooks |
| `.github/workflows/` | `build.yml` (the gate definition), `codeql.yml`, `secret-validation.yml`, `app-auth-smoke.yml`, `drift-scan.yml`, `guardrails-compliance.yml`, `web-browser.yml` |

## Reading OpenSpec status

Use [`docs/OPENSPEC-INDEX.md`](docs/OPENSPEC-INDEX.md) at the revision under
review. Three packages are tracked there: `rtp-beginner-tracks-2026-10` (Phase 5,
tasks T-01..T-46 landed; Sprint 48 rows S48-01/03/04 blocked on named inputs),
`rtp-ci-gate-repair-2026-11` (`SPEC-22`, implemented, awaiting a green freeze
chain at the current head), and `rtp-dependabot-version-groups-2026-12`
(`SPEC-23`, landed at `27b4147`, awaiting a grouped Dependabot PR). Claims are
evidenced at a named head SHA — the freeze record
quotes an "N/N at SHA" total, and a total measured at a different commit is not
evidence for this one. The RedEye review lane is a standing rule for every
OpenSpec. Per-row "Not verified" notes in the sprint files are the source of
truth; `docs/CARRY-FORWARD.md` does not restate them. Note:
`.devgate/openspec/` in the working tree belongs to a different project and is
out of scope here.

## Where to resume

1. **Local alignment & collaborative slices setup (2026-12-29).** Local `main`
   was aligned to `origin/main` @ `2d4c14375fc57b2fac7b836143ae47034506ccf9`
   after the 2026-12-26 history cleanup, `.devgate` was updated to `56e9d82b`
   (`v1.10.1-2-g56e9d82b`, collaborative slices), the 10 merged local `pr-*`
   branches were pruned, and `openspec/slices/` was initialized from
   `openspec/slices-manifest.json`.
2. **key02 downstream verification.** The `deploy/rtp-mcp` proxy mint change is
   on `main` (updated at `2d4c143` to read `RTP_MINT_SSH_TARGET` from the
   environment or an SSH alias). Historical `b55ac5ea` checks do not prove
   downstream deployment or live credential behavior; Gateway's downstream
   verification remains open.
3. **Active content & backlog work orders** (repository state as of the docs' own dates):
   - `docs/CARRY-FORWARD.md` "Next session": local RedEye model (unblocks
     S48-01/S48-03), AHV 11 admin guide / AOS guide (unblocks S48-04's
     storage-fabric claims), `chore/digest-followups` (`b61a835`, `NEXT-946`)
     and `forge-bot/NEXT-548` (`cf78f75`) branch disposition (owner call), and
     a full `tests/gates/run_freeze_chain.sh --expect-sha <full SHA>` run on a
     host with `.NET 10 SDK`, network/ShellCheck provisioning, and headless Chrome.
   - `docs/OVERNIGHT-QUEUE.md`: its 2026-11-21 run is complete (W1–W5 done);
     the "Blocked — not queued" table lists the rows that need owner decisions
     (RedEye provider activation — a SPEC-15 tripwire; the AHV/AOS guide; a
     human rights review of the six ingest-source PDFs).
   - `docs/SPRINT-PLAN.md` + `docs/sprints/SPRINT-PLAN.md` for sprint-level
     status (Sprint 48 landed with five of six rows 🟡 on inputs the repo does
     not contain).

## Gates

The authoritative gate definition is `.github/workflows/build.yml`; the one
command that runs the same chain in the same order is:

```bash
bash tests/gates/run_freeze_chain.sh --expect-sha <full 40-char SHA>
```

Build and test (as the repo defines them):

```bash
dotnet build RadicalTrainingPlatform.Core/RadicalTrainingPlatform.Core.csproj --configuration Release
dotnet build RadicalTrainingPlatform.Desktop/RadicalTrainingPlatform.Desktop.csproj --configuration Release
dotnet test RadicalTrainingPlatform.Core.Tests/RadicalTrainingPlatform.Core.Tests.csproj --configuration Release --collect:"XPlat Code Coverage"
dotnet build RadicalTrainingPlatform.Desktop.Tests/RadicalTrainingPlatform.Desktop.Tests.csproj --configuration Release
./RadicalTrainingPlatform.Desktop.Tests/bin/Release/net10.0/RadicalTrainingPlatform.Desktop.Tests   # headless Avalonia smoke
```

Note: the `.sln` does not build on Linux (Legacy.WinForms is windows-targeted);
CI builds the three Linux-legitimate projects one at a time. Per CLAUDE.md,
`dotnet build RadicalTrainingPlatform.sln` is the full build where Legacy can
compile, and `-p:EnableWindowsTargeting=true` is the documented Linux/macOS
workaround for the whole solution.

Content-manifest integrity (real CI steps):

```bash
python3 scripts/lint-content.py && python3 scripts/lint-content.py --self-test
python3 scripts/validate-manifests.py && python3 scripts/validate-manifests.py --self-test
python3 scripts/check-item-identity.py && python3 scripts/check-item-identity.py --self-test
python3 scripts/generate-study-content.py --check
python3 scripts/check-content-targets.py && python3 scripts/check-content-targets.py --self-test
python3 scripts/check-readme-counts.py
python3 scripts/check-nca-remap.py && python3 scripts/check-nca-remap.py --self-test
python3 scripts/check-item-hygiene.py && python3 scripts/check-item-hygiene.py --self-test
python3 scripts/check-coverage.py && python3 scripts/check-file-sizes.py
```

These are a subset — the full ordered chain (packaging, security baseline,
brand, RedEye lane, traceability, ShellCheck, vuln gate, and more) is what
`run_freeze_chain.sh` runs. Never weaken a gate, skip a check, or allowlist a
finding to reach green. Gates carry failing + passing fixtures by convention;
a gate that cannot fail proves nothing.

## Open questions

- **No full green freeze-chain total is recorded at `2d4c143`.** The most recent
  green historical totals are **77/77 at `00aed23`** (2026-11-23, SPEC-22) and
  **74/74 at `96f1ae9`** (2026-11-04). A 2026-12-29 sandbox run at `2d4c143`
  scored **64/77**: all 13 failures were environmental (1 network download in
  `run_shellcheck_provision_fixtures.sh`, 6 missing `.NET 10.0.100` SDK while
  only `11.0.101` is installed, 6 missing `/opt/google/chrome/google-chrome`).
  Re-run `run_freeze_chain.sh --expect-sha 2d4c14375fc57b2fac7b836143ae47034506ccf9`
  on a CI/full-toolchain host to establish a green total.
- **RedEye model stage**: S48-01/S48-03 stay blocked until a provider (or the
  owner-requested local model, endpoint + model name) is activated — a SPEC-15
  tripwire, i.e. an owner decision. The shipped default is `activation: false`;
  no provider was enabled and no paid call was made.
- **S48-04** storage-fabric claims remain unverified pending a readable AHV 11
  / AOS guide or the owner's sign-off on the sheet's remaining claims.
- **S48-07 rights column**: no rights review of the six ingest-source PDFs has
  been performed — that is the column's honest value, not a bug.
- **`chore/digest-followups` (`b61a835`, `NEXT-946`) and `forge-bot/NEXT-548`
  (`cf78f75`)** are still local-only and flagged by the audit digest: land or
  relocate/delete them (owner call).
- The exact scope of Gateway's downstream verification (what artifact, what
  environment, what constitutes a pass) is defined outside this repository and
  is not known here.
