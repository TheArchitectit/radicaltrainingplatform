# Evidence — PT-0004 (`scenario-renderers-remaining` — cloud vertical slice)

- **Partition:** `PT-0004` (`SL-0002` / `rtp-scenarios-next`)
- **Claim:** `efd4749bbece`
- **Branch:** `work/scenario-renderers-cloud-slice`
- **Date:** 2026-12-29
- **Requirements:** `REQ-SC-01`, `REQ-SC-05` (`TK-0008`, `TK-0009`)
- **Prerequisite fix landed on `main`:** `9d8e12d` (`scripts/scan-scenario-validators.py` now scans all split `scenarios-*.js` files alongside `scenarios.js`, with regression test in `tests/gates/run_validator_scan_fixtures.sh`).

## What Shipped

### 1. Declarative `DecisionLabView` renderer
- Added `RadicalTrainingPlatform.Web/js/views/decision-lab.js`:
  - Renders an optional inspectable brief panel (`decision-brief-opened` trace record) and declarative single-choice decision steps (`decision-selected` trace record).
  - Purely trace-driven — owns no scoring logic, adds zero `StateEngine` schema collections, performs zero network calls, escapes dynamic text, and renders the exact `REQ-SC-05` label: *"Simulated environment — every action here mutates a local simulation only. No real systems are contacted."*
  - Re-answering appends a new record so validators judge the learner's final selection.
- Registered `decision-lab` dispatch in `RadicalTrainingPlatform.Web/js/views/scenarios.js` beside `ticket` and `nca-lab`.
- Added `./js/views/decision-lab.js` and `./js/views/scenarios-cloud.js` to `RadicalTrainingPlatform.Web/sw.js` offline cache list.

### 2. First two cloud scenarios (closing the zero-scenario gap on AZ-104 and AWS-SAA)
- Added `RadicalTrainingPlatform.Web/js/views/scenarios-cloud.js`:
  - `az104-rbac-01` (`AZ-104`): Least-Privilege RBAC and Scope (`brief` required; `role`, `scope`, `identity`).
  - `aws-saa-ha-01` (`AWS-SAA`): Multi-AZ High Availability Design (`brief` required; `compute`, `database`, `decoupling`).
- All validators are pure over `(state, action_trace)` and enforce `requireBrief`, wrong-choice failure naming the selected option, and last-record-wins semantics.

### 3. Walkthroughs, fixtures, and demo-sweep pin
- Added walkthroughs for `az104-rbac-01` and `aws-saa-ha-01` to `tests/gates/web/lib/scenario-walkthroughs.mjs`.
- Bumped `EXPECTED_PRESENT` from `51` to `53` in `tests/gates/web/demo-sweep-report.mjs`.
- Added `tests/gates/web/cloud-scenarios.mjs` (fresh-seed negativity, brief-unread negativity, wrong-choice localised negativity, last-record-wins in both directions, walkthrough positivity, reset restoration, `REQ-SC-05` label check, registry wiring).

## Verification Run on `work/scenario-renderers-cloud-slice`
- `bash tests/gates/run_web_fixtures.sh` — **PASS** (35/35 incl. `cloud-scenarios.mjs`, `demo-sweep-report.mjs` at 53 scenarios, `demo-independence.mjs`, `scenario-sweep.mjs`, `brand-disclaimer-snapshot.mjs`, `nca-scenarios.mjs`, `ticket-scenarios.mjs`)
- `bash tests/gates/run_validator_scan_fixtures.sh` — **PASS** (4/4 incl. split `scenarios-*.js` regression and live repo scan covering `scenarios-cloud.js`)
- `python3 scripts/check-selfhost.py` — **PASS**
- `python3 scripts/check-imports.py` (repo and `--root RadicalTrainingPlatform.Web/js`) — **PASS**
- `python3 scripts/check-brand.py` — **PASS**
- `python3 scripts/check-security-baseline.py` — **PASS**
- `python3 scripts/check-artifact-secrets.py` — **PASS**
- `python3 scripts/check-file-sizes.py` — **PASS** (0 over 500/600)
- `python3 scripts/check-traceability.py` — **PASS**

## Remaining Scope & Not Verified on This Host
- This is the first vertical slice (2 of the remaining planned scenarios, covering the two zero-scenario exams AZ-104 and AWS-SAA). The remaining CompTIA A+ Core 1/2 and Network+ scenarios can build on `DecisionLabView` in follow-up slices.
- Real headless-Chrome legs (`smoke-web.mjs`, `nca-lab-web.mjs`, `a11y-web.mjs`) and `.NET 10` builds/tests were **not** executed on this sandbox host (missing `/opt/google/chrome/google-chrome` and `.NET 10.0.100` SDK).
- Independent review and merge to `main` are required before `accept PT-0004`.
