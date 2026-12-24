# Sprint NEXT-895 / NEXT-901: Dependabot version-update groups

1. Freeze the baseline config and confirm neither update entry has a group.
2. Run the grouping regression against the baseline, then add one version-update group per ecosystem and rerun it.
3. Inspect the exact change, compare normalized configs and request independent review before publishing.
4. Verify the published SHA and report observed CI and Dependabot state independently. A normal build does not prove Dependabot created a grouped update.

Contract: [SPEC-23](openspec/SPEC-23-dependabot-version-groups.md). No runner, release-policy, manual workflow, or repository-setting changes are part of the sprint.
