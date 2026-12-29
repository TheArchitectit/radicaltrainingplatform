# Evidence — PT-0001 (`nca-obj-3-2-and-beta-headings`)

- **Partition:** `PT-0001` (`SL-0001` / `rtp-beginner-tracks-2026-10`)
- **Claim:** `e72a9be6b059`
- **Branch:** `work/nca-obj-3-2-and-beta-headings`
- **Date:** 2026-12-29
- **Requirements:** `REQ-NCA-05`, `REQ-NCA-06` (`TK-0001`, `TK-0002`, `TK-0003`)

## Summary of Changes

### `TK-0003` — Remove surviving beta `## Domain` headings (`REQ-NCA-05`)
Replaced the four surviving beta blueprint domain headings in the legacy root banks so `QuestionParser.DomainHeaderRx` (`^##\s+(?:DOMAIN|Domain)\s*(\d+)`) no longer extracts superseded beta section names into `Question.Domain` (which Desktop `StatsView` renders).

- `NCA-75-Part1.md:3`: `## Domain 1: Describe Lifecycle Management (~20%)` → `## Legacy Section 1 (superseded beta blueprint — see content/exams/NCA-75/remap.csv)`
- `NCA-75-Part1.md:127`: `## Domain 2: Describe Nutanix Basic Administration (~30%)` → `## Legacy Section 2 (superseded beta blueprint — see content/exams/NCA-75/remap.csv)`
- `NCA-75-Part2.md:3`: `## Domain 3: Maintain Environmental Health (~25%)` → `## Legacy Section 3 (superseded beta blueprint — see content/exams/NCA-75/remap.csv)`
- `NCA-75-Part2.md:247`: `## Domain 4: Describe Cluster Configuration (~25%)` → `## Legacy Section 4 (superseded beta blueprint — see content/exams/NCA-75/remap.csv)`

`NCA-75-Part3-GapFill.md` already uses `## Section A:`–`## Section D:` (no beta `## Domain` headings). No `### Q*` headers, stems, options, keys, or explanations changed, and `content/exams/NCA-75/remap.csv` keeps its historical `oldDomain` values intact.

### `TK-0001` — NCA-75 objective `3.2` coverage (`REQ-NCA-06`)
Measured directly against the repository before editing — **no duplicate items authored and no IDs renumbered**:

- **PWA / released corpus (`content-targets-baseline.json`):** `NCA-75/3.2` already has **13 items**, meeting the R2 floor (≥3/objective):
  - 10 items in `content/exams/NCA-75/questions/nca75-new-part2.md` (`NUTANIX-NCA-75-Q115..Q124`)
  - 3 items in `content/exams/NCA-75/questions/nca75-pilot.md` (`Q25`–`Q27`, hardware maintenance/evacuation/disk failure)
- **Legacy root banks (`content/exams/NCA-75/remap.csv`):** 0 of the 140 legacy beta items map to `3.2`. `check-nca-remap.py` enforces `EXPECTED_ROWS = 140`, matching the 140 parsed questions across `NCA-75-Part1.md` (40), `NCA-75-Part2.md` (40), and `NCA-75-Part3-GapFill.md` (60). Adding questions to the legacy root banks or fabricating a remap for `3.2` from unrelated items (`Part1:Q5` LCM pre-check, `Part2:Q15` Curator background rebuild, `Part2:Q17` SSD health monitoring) was rejected as dishonest and contract-breaking.

### `TK-0002` — Manifest regeneration & gate verification
Regenerated `content-manifest.json` (`python3 scripts/generate-bundle-manifest.py --content content --out content-manifest.json`) to refresh the hashes for `NCA-75-Part1.md` and `NCA-75-Part2.md`.

Checks run on `work/nca-obj-3-2-and-beta-headings`:
- `python3 scripts/generate-bundle-manifest.py --content content --out content-manifest.json --check` — **PASS**
- `python3 scripts/generate-study-content.py --check` — **PASS**
- `python3 scripts/check-content-bundle.py` — **PASS** (512 assets hash-matched)
- `python3 scripts/check-nca-remap.py` — **PASS** (140 rows, every ID resolves, 13/14 legacy objectives)
- `bash tests/gates/run_remap_fixtures.sh` — **PASS** (7 seeded defects + clean 140-row fixture + repo `remap.csv`)
- `python3 scripts/check-item-identity.py` — **PASS** (0 live semantic-ID collisions)
- `python3 scripts/check-item-hygiene.py` — **PASS** (24 released banks, 419 items)
- `python3 scripts/check-content-targets.py` — **PASS** (1,199 items across 131 objectives, 0 regressions)
- `python3 scripts/check-readme-counts.py` — **PASS**
- `python3 scripts/check-brand.py` — **PASS**
- `python3 scripts/check-security-baseline.py` — **PASS**
- `python3 scripts/check-artifact-secrets.py` — **PASS**
- `python3 scripts/check-traceability.py` — **PASS**
- `python3 scripts/check-file-sizes.py` — **PASS** (0 over 500/600)
- Direct regex check against `QuestionParser.DomainHeaderRx` and all four beta domain strings across `NCA-75-Part1.md`, `NCA-75-Part2.md`, `NCA-75-Part3-GapFill.md` — **PASS** (0 matches)

## Not Verified on This Host
- `dotnet test` (`Core.Tests` incl. `ManifestBlueprintTests` and `ErrataTests`) and Desktop `StatsView` runtime rendering were **not** executed here because `global.json` pins `.NET SDK 10.0.100` (`latestFeature`) while this host has only `11.0.101`.
- Independent review of this submitted commit is required before acceptance/merge (`PT-0001` check-in does not accept or merge).
