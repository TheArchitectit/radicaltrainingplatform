# RadicalTrainingPlatform — Project Guidelines

## Project Overview

Cross-platform certification study platform for Nutanix, CompTIA, Azure, and AWS: 1,458 legacy Nutanix practice questions (4 exams, desktop/legacy) plus 1,199 `draft-preview` PWA items (6 exams, 5 tracks), synthwave-themed UI, blueprint coverage tracking, and a lab simulator.

**Stack:** .NET 10 / C# 13 / Avalonia 12.0 / QuestPDF / HTML+JS PWA

## Architecture

```
RadicalTrainingPlatform.Core (net10.0 — no UI deps)
  ├── Models/          Question, AnswerOption, BlueprintObjective, ExamCatalogItem
  ├── Abstractions/    IQuestionParser, IBlueprintService, IReferenceService
  ├── Services/        DI impls (HardcodedBlueprintService, HardcodedReferenceService,
  │                    QuestionParser) + obsolete static shims for legacy WinForms
  ├── ViewModels/      ExamSessionViewModel
  ├── Infrastructure/  IExamRepository, IFileProvider
  └── PdfExport/       ExamPdfExporter (QuestPDF)

RadicalTrainingPlatform.Core.Tests (xUnit — parser, blueprint, viewmodel, infra,
  session store, errata; composition root covered by CompositionRootTests)

RadicalTrainingPlatform.Desktop (net10.0 — Avalonia 12.0)
  ├── Views/           ExamSelectorView, QuestionView, OptionCard, BlueprintView, StatsView
  ├── Controls/        SynthwaveProgressBar, BlueprintCanvas
  ├── LabSimulator/    CefBridge, LabSimulatorView
  └── Simulators/      Lab simulator templates

RadicalTrainingPlatform.Web (static PWA)
  ├── index.html, manifest.json, sw.js
  ├── js/              app.js, core/, views/
  └── css/

RadicalTrainingPlatform.Legacy.WinForms (net10.0-windows)
  └── MainForm.cs (59K GDI+ synthwave UI — preserved for reference)
```

### Dependency Rule

**UI depends on Core. Core NEVER depends on UI.**

- Core: `net10.0` — zero UI framework references
- Desktop: references Core, uses Avalonia
- Web: standalone HTML/JS/CSS, no .NET dependency
- Legacy: references Core, uses WinForms (Windows-only)

## Guardrails (from agent-guardrails-template v2.8.0)

### The Four Laws

1. **Read Before Editing** — Never modify code without reading it first
2. **Stay in Scope** — Only touch files explicitly authorized
3. **Verify Before Committing** — Build and test all changes
4. **Halt When Uncertain** — Ask for clarification instead of guessing

### Three Strikes Rule

If an operation fails 3 times: HALT and escalate to the user.

### Pre-Edit Checklist

- [ ] Read the target file(s) completely
- [ ] Verify operation is within authorized scope
- [ ] Confirm which project layer you're modifying
- [ ] Check for cross-layer dependency violations (Core must not reference UI)

### Forbidden Actions

- Adding `System.Windows.Forms` or `Avalonia` references to Core
- Using `System.IO.Directory` directly in Core (use `IFileProvider`)
- Force pushing to main
- Committing secrets or `.env` files
- Modifying unread code

## Working Conventions

### Build & Test

```bash
# Build everything (Core + Desktop — Legacy WinForms won't build on Linux)
dotnet build RadicalTrainingPlatform.sln

# Build individual projects
dotnet build RadicalTrainingPlatform.Core
dotnet build RadicalTrainingPlatform.Desktop

# Run desktop app
dotnet run --project RadicalTrainingPlatform.Desktop
```

### Commit Format

```
<type>: <description>

Co-Authored-By: Claude <noreply@anthropic.com>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `rename`

### File Modifications

- Prefer small, single-file edits
- Commit after each logical change
- Core changes must build on `net10.0` with zero warnings
- Desktop changes must build on `net10.0` with Avalonia 12.0
- **Source file size is enforced** by `scripts/check-file-sizes.py`: 500 lines for
  source, 600 for tests, 300 is a warning. Generated files (a `GENERATED` marker in
  the first five lines) and `RadicalTrainingPlatform.Legacy.WinForms/` are exempt.
  Split a file before you grow it past the limit — the gate fails the chain and CI.

## Key Files

| File | Purpose |
|------|---------|
| `docs/sprints/SPRINT-PLAN.md` | Master sprint plan (48 sprints; Phases 1–5 incl. OpenSpec `rtp-beginner-tracks-2026-10`); per-sprint details in `docs/sprints/SPRINT-NN.md` |
| `docs/DESIGN-PLAN.md` | Design plan (DI refactor: see Phase 1.5) |
| `docs/MASTER-PROJECT-PLAN.md` | Multi-year roadmap |
| `docs/ROADMAP-CROSSPLATFORM.md` | Cross-platform architecture decisions |
| `RadicalTrainingPlatform.sln` | Solution file (all 4 projects incl. Tests) |
| `RadicalTrainingPlatform.slnx` | XML solution file (populated — mirrors .sln) |

CI: `.github/workflows/build.yml` — `build-linux` on fleet runner `ci-host-a-rtp`
(label `devgate-rtp`, quadlet recorded in `deploy/`), `build-winforms` on hosted.

## Documentation Standards

- **500-Line Max**: No document over 500 lines. Split if needed.
- **Update SPRINT-PLAN.md** when completing or adding sprint tasks.
