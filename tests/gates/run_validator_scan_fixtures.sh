#!/usr/bin/env bash
# REQ-SC-01 fixture chain: the bad fixture (constant-true validator) must
# FAIL the scan, the good fixture (state-based validators) must PASS, and
# the live repo tree must PASS.
set -u
cd "$(dirname "$0")/../.."

fail=0

python3 scripts/scan-scenario-validators.py tests/gates/fixtures/validator-scan/bad >/dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "FAIL: constant-true fixture passed the scan (scanner cannot detect the defect)"
    fail=1
else
    echo "PASS: constant-true fixture failed the scan as required"
fi

python3 scripts/scan-scenario-validators.py tests/gates/fixtures/validator-scan/good >/dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "PASS: state-based fixture passed the scan"
else
    echo "FAIL: state-based fixture failed the scan"
    fail=1
fi

python3 scripts/scan-scenario-validators.py >/dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "PASS: repo scenario registries clean (REQ-SC-01 armed, T-14/S46-04)"
else
    echo "FAIL: repo scenario registries failed the scan (REQ-SC-01)"
    fail=1
fi

# Regression: split scenarios-*.js files must also be scanned in repo mode.
python3 - <<'PY'
import importlib.util, pathlib, sys, tempfile
spec = importlib.util.spec_from_file_location("scan_sv", "scripts/scan-scenario-validators.py")
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
with tempfile.TemporaryDirectory() as td:
    views = pathlib.Path(td) / "views"
    views.mkdir()
    (views / "scenarios.js").write_text("export const SCENARIOS = [];\n", encoding="utf-8")
    (views / "scenarios-split.js").write_text(
        "export const X = [{ id: 's-1', objectives: [{ id: 'obj-1', validate: () => true }] }];\n",
        encoding="utf-8",
    )
    mod.VIEWS_DIR = views
    regs = mod.repo_registries()
    assert any(p.name == "scenarios-split.js" for p in regs), f"split file missed: {regs}"
    hits = [h for r in regs for h in mod.scan(r)]
    assert any("scenarios-split.js" in h and "s-1" in h and "obj-1" in h for h in hits), hits
print("PASS: split scenarios-*.js regression caught constant-true validator")
PY
if [ $? -ne 0 ]; then
    fail=1
fi

exit $fail
