# Slice and partition scope

Generated from an explicit manifest. Non-active dispositions are not runnable.
Dependencies use actual SL/PT ids. Ownership is not acceptance evidence,
completion or authorization. See requirement-tasks.jsonl for source hashes.

## SL-0001 (beginner-tracks) — rtp-beginner-tracks-2026-10

- **Disposition:** active
- **Partition:** PT-0001 — nca-obj-3-2-and-beta-headings
- **Requirements:** rtp-beginner-tracks-2026-10:REQ-NCA-06, rtp-beginner-tracks-2026-10:REQ-NCA-05
- **Depends on:** none
- **Blocked on:** none
  - TK-0001: Author original NCA-75 items mapped to objective 3.2 without renumbering existing IDs.
  - TK-0002: Regenerate bundle manifests if needed and verify remap, hygiene, identity, and README count gates.
  - TK-0003: Remove surviving beta Domain headings from NCA-75-Part1..3.md while keeping remap.csv oldDomain inta

## SL-0001 (beginner-tracks) — rtp-beginner-tracks-2026-10

- **Disposition:** active
- **Partition:** PT-0002 — nca-provenance-and-lane-checks
- **Requirements:** rtp-beginner-tracks-2026-10:REQ-NCA-01, rtp-beginner-tracks-2026-10:REQ-REV-01, rtp-beginner-tracks-2026-10:REQ-REV-04
- **Depends on:** none
- **Blocked on:** owner-c02-provenance-policy, owner-redeye-activation
  - TK-0004: Establish owner-approved C-02 provenance records for the 140 legacy NCA-75 root bank items (do not f
  - TK-0005: Implement explanation re-read and rights-status checks in the RedEye lane with failing and passing f
  - TK-0006: Re-run the RedEye lane and gate across all 140 NCA-75 rows after provenance and checks land.

## SL-0001 (beginner-tracks) — rtp-beginner-tracks-2026-10

- **Disposition:** active
- **Partition:** PT-0003 — nca-cheatsheet-remainder
- **Requirements:** rtp-beginner-tracks-2026-10:REQ-NCA-04
- **Depends on:** none
- **Blocked on:** owner-ahv-aos-guide-remainder
  - TK-0007: Verify or sign off remaining unverified claims (RF copies, extent sizes, EC-X, AES, CVM role table,

## SL-0002 (scenarios-next) — rtp-scenarios-next

- **Disposition:** planning-only
- **Partition:** PT-0004 — scenario-renderers-remaining
- **Requirements:** rtp-scenarios-next:REQ-SC-01, rtp-scenarios-next:REQ-SC-05
- **Depends on:** none
- **Blocked on:** none
  - TK-0008: Design deterministic renderer(s) beyond ip/gateway/dns Ticket Lab for the 13 remaining planned scena
  - TK-0009: Define fresh-seed negative, wrong-state negative, and walkthrough-to-100% fixtures for each new rend

## SL-0003 (ci-gate-repair) — rtp-ci-gate-repair-2026-11

- **Disposition:** record-only
- **Partition:** PT-0005 — spec-22-full-chain-verification
- **Requirements:** rtp-ci-gate-repair-2026-11:R-24
- **Depends on:** none
- **Blocked on:** none
  - TK-0010: Run run_freeze_chain.sh --expect-sha <HEAD> on a host with .NET 10 SDK, ShellCheck/network, and head

## SL-0004 (dependabot-groups) — rtp-dependabot-version-groups-2026-12

- **Disposition:** record-only
- **Partition:** PT-0006 — spec-23-grouped-pr-check
- **Requirements:** rtp-dependabot-version-groups-2026-12:RTP-DEP-02
- **Depends on:** none
- **Blocked on:** none
  - TK-0011: Observe a scheduled Dependabot run producing a grouped version-update PR for NuGet or GitHub Actions
