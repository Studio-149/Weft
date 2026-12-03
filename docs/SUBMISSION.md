# Catalog and contest preparation

Prepared **4 December 2026 (Europe/Berlin)**.

**Application:** Weft · **ID:** `dev.studio149.weft`  
**Source:** https://github.com/Studio-149/Weft  
**Intended category:** `art` · **License:** MIT  
**Status:** development preparation. No Weft catalog PR or contest entry has been made, and no submission source commit has been selected.

## Ordinary catalog preparation

Start with [current BUSY agent guidance](https://go.busy.app/agents), then reread the catalog's [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) and [Terms for Authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md).

Before choosing a candidate:

- Finish the first-version acceptance criteria in [APP-BRIEF.md](APP-BRIEF.md).
- Keep the source public with its license and the exact supported lockfile.
- Verify a clean install and direct `busy-cli build`; the catalog build must not need the private Lab, emulator, install scripts or a custom prebuild.
- Test the candidate on the official emulator or supported physical Bar and record its actual firmware and results in [VALIDATION.md](VALIDATION.md).
- Capture native front/rear PNGs from that tested candidate. The generated concept board is design material, not a valid catalog screenshot.
- Review app metadata, original icons, listing text, package limits and the current local preflight.

A catalog PR adds only `applications/dev.studio149.weft/manifest.yml`, pointing to the tested public repository and its complete 40-character commit SHA. Create that file when the candidate exists; do not use a placeholder SHA. The catalog rebuilds from source and performs its own checks and review.

Describe AI use accurately. AI-assisted design, code, tests, documentation and any generated artwork must be disclosed according to the current PR template. Keep the scope of any author or testing declaration aligned with its evidence and the user's session authorization.

## Dated 2026 contest conditions

The [official contest rules](https://go.busy.app/terms-of-js-apps-contest) apply in addition to the catalog's terms. The entry period ends **7 December 2026 at 23:59 UTC**, which is **8 December at 00:59 CET in Munich**. An app must also be approved and published in the catalog by **10 December 2026** for prize eligibility; the rules give no exact time for that second condition.

The judged version is the source version referenced in the PR at the entry deadline. Later changes do not count for judging. Each app is a separate entry and can enter one category. For a collaborative entry, the person who opens its PR is the entrant and prize recipient. Catalog review, publication and prize selection remain external decisions.

The current task prepares the repository. It does not submit Weft or select the contest checkbox. When a submission is authorized and completed, replace this status with the actual PR link, source SHA, entrant, checkbox state and check results.

## Sibling submission

[Lights Out PR #309](https://github.com/busy-app/busy-apps-catalog/pull/309) is a separate app submission. Its source pin, category, declarations and review state do not transfer to Weft. See the [Lights Out submission record](https://github.com/Studio-149/Lights-Out/blob/main/docs/SUBMISSION.md) for its own status.
