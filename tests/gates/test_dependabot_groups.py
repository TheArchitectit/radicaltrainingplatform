"""Scoped policy checks: python3 -m unittest discover -s tests/gates -p test_dependabot_groups.py.

Requires PyYAML for development verification; adds no runtime dependency.
"""

from copy import deepcopy
from pathlib import Path
import unittest

import yaml


CONFIG = Path(__file__).resolve().parents[2] / ".github" / "dependabot.yml"
GROUPS = {"nuget": "nuget-version-updates", "github-actions": "actions-version-updates"}


def assert_groups(case, config):
    case.assertEqual(config["version"], 2)
    entries = config["updates"]
    case.assertEqual(len(entries), len(GROUPS))
    case.assertEqual({entry["package-ecosystem"] for entry in entries}, set(GROUPS))
    for entry in entries:
        group = GROUPS[entry["package-ecosystem"]]
        case.assertEqual(entry.get("groups"), {
            group: {"applies-to": "version-updates", "patterns": ["*"]},
        })
        case.assertEqual(entry["directory"], "/")
        case.assertEqual(entry["schedule"], {"interval": "weekly"})
        case.assertEqual(entry["open-pull-requests-limit"], 10)


class DependabotGroupsTest(unittest.TestCase):
    def setUp(self):
        self.config = yaml.safe_load(CONFIG.read_text(encoding="utf-8"))

    def test_version_only_groups_per_ecosystem(self):
        assert_groups(self, self.config)

    def test_detects_security_group(self):
        candidate = deepcopy(self.config)
        candidate["updates"][0]["groups"] = {
            "nuget-version-updates": {"applies-to": "security-updates", "patterns": ["*"]},
        }
        with self.assertRaises(AssertionError):
            assert_groups(self, candidate)

    def test_detects_changed_cadence(self):
        candidate = deepcopy(self.config)
        candidate["updates"][0]["groups"] = {
            "nuget-version-updates": {"applies-to": "version-updates", "patterns": ["*"]},
        }
        candidate["updates"][0]["schedule"]["interval"] = "daily"
        with self.assertRaises(AssertionError):
            assert_groups(self, candidate)
