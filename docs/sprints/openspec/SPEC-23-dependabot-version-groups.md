# SPEC-23: Group scheduled Dependabot updates

Status: proposed for NEXT-895 and NEXT-901. See the [execution sprint](../SPRINT-NEXT-895.md).

## Problem and scope

Serial dependency updates can contend for the same dependency graph and cause repeated SBOM refreshes. Under the existing root-directory NuGet and GitHub Actions update entries, group ordinary scheduled version updates within each ecosystem. Do not change the cadence, directory, pull request limits, security update or vulnerability policy, SBOM workflow, merge settings, dependencies or runner configuration.

## Requirements

- **RTP-DEP-01:** A version update that matches the existing NuGet entry SHALL be eligible for its own ecosystem's single wildcard group. The GitHub Actions entry SHALL use a separate group. Both groups SHALL explicitly apply to `version-updates` only, leaving security updates outside the groups.
- **RTP-DEP-02:** Both existing update entries SHALL retain their original directory, cadence and open PR limit. This configuration SHALL NOT represent Dependabot service execution as verified without a subsequent run or corresponding grouped PR.

## Verification

- **TM-DEP-01:** In `tests/gates/test_dependabot_groups.py`, the old ungrouped config fails the group assertion. The exact configured groups pass. Controls reject a security-update group and a changed update schedule.
- **TM-DEP-02:** Compare the old and new parsed configs after removing `groups`; they must match exactly. Check the patch does not modify the SBOM or security workflows.
- **RedEye lane: not applicable.** No exam item, answer key, or blueprint claim is touched.

GitHub's [Dependabot options reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference#groups) defines `applies-to` and group `patterns`. This scope does not cover the other gate and runner work in NEXT-906.
