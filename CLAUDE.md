# RadicalTrainingPlatform — Project Guidelines

## Project Overview

Cross-platform certification study platform for Nutanix (and future vendors). 2,378 practice questions across 8 exams (5 Nutanix, 3 CompTIA), synthwave-themed UI, blueprint coverage tracking, and a lab simulator.

**Stack:** .NET 10 / C# 13 / Avalonia 12.1 / QuestPDF / HTML+JS PWA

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

RadicalTrainingPlatform.Desktop (net10.0 — Avalonia 12.1)
  ├── Views/           ExamSelectorView, QuestionView, OptionCard, BlueprintView, StatsView
  ├── Controls/        SynthwaveProgressBar, BlueprintCanvas
  ├── LabSimulator/    SimulatorBridge, LabSimulatorView
  └── Simulators/      Lab simulator templates
  (ships the question banks, errata.json and the Web/ folder next to the binary)

RadicalTrainingPlatform.Desktop.Tests (xunit.v3 + Avalonia.Headless — smoke tests
  of the real MainWindow, SimulatorBridge handlers; `dotnet test` or run the built exe)

RadicalTrainingPlatform.Web (static PWA — the ONLY copy of the simulator web app;
  Desktop and WinForms link it as LabSimulator/Web)
  ├── index.html, manifest.json, sw.js (bump CACHE_NAME when shipping changes)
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
# Whole solution: Windows only (Legacy WinForms fails on Linux, NETSDK1100)
dotnet build RadicalTrainingPlatform.sln

# Linux / macOS: build the cross-platform projects individually
dotnet build RadicalTrainingPlatform.Core
dotnet build RadicalTrainingPlatform.Desktop

# Tests (both suites; Desktop.Tests is headless — no display needed)
dotnet test RadicalTrainingPlatform.Core.Tests
dotnet test RadicalTrainingPlatform.Desktop.Tests

# CI content/web guards
python3 scripts/lint-content.py
python3 scripts/check-web-imports.py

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

## Key Files

| File | Purpose |
|------|---------|
| `docs/sprints/SPRINT-PLAN.md` | Master sprint plan (44 sprints); per-sprint details in `docs/sprints/SPRINT-NN.md` |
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
