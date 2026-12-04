# Catalog and contest preparation

**Release gate:** Weft remains on 0.x during private device testing. Reserve 1.0.0 for the competition submission. The 1.0.0 pin below is a historical preparation artifact, not approval to submit it. Refresh the source pin and screenshots after the final candidate is selected.


Updated **4 December 2026 (Europe/Berlin)**.

| Item | Candidate |
| --- | --- |
| Application | Weft |
| App ID | `dev.studio149.weft` |
| Source repository | [Studio-149/Weft](https://github.com/Studio-149/Weft) |
| Tested first version | 1.0.0 |
| Tested source | [`4877dffdd35a74b8cd8e4d88095395996c727bc8`](https://github.com/Studio-149/Weft/commit/4877dffdd35a74b8cd8e4d88095395996c727bc8) |
| Category | `art` |
| License | MIT |
| Current submission state | Manifest and PR draft prepared; no Weft catalog PR or competition entry has been opened |

## Candidate verification

The tested public source passed **21 focused tests**, **37 native emulator checks**, and the official local preflight with **54 passes, zero failures and zero warnings**. Its [GitHub CI run passed](https://github.com/Studio-149/Weft/actions/runs/47232690676) from a fresh checkout. See the [native validation record](VALIDATION.md) and [post-push local preflight result](catalog-preflight.json). Five applicable checks require the catalog PR or its own build/review context.

The [prepared manifest](catalog-manifest.yml) pins that exact public source. Copy it to `applications/dev.studio149.weft/manifest.yml` in a future catalog PR. It references the three native front images and two rear images already present at the pinned commit. Later maintainer-documentation commits do not require changing this tested application pin.

## Prepared materials

- [CATALOG.md](../CATALOG.md) is the user-facing listing description. It uses the catalog's supported Markdown subset.
- [catalog.json](../catalog.json) contains the category, short description, description reference, inline changelog and selected screenshot paths.
- The selected native catalog PNGs belong under `screenshots/`. The first front image is the cover. Enlarged previews and the generated concept board are not listed as catalog screenshots.
- [VALIDATION.md](VALIDATION.md) records the exact source version, commands, emulator and evidence actually checked. Read it before choosing the source commit.
- [CATALOG-PR.md](CATALOG-PR.md) is an unsubmitted PR-description draft with the AI disclosure and author checklist.

The pinned official emulator CLI generated the local submission bundle after the tested candidate was pushed. Its source origin, full SHA and screenshot paths were checked against that public commit. The maintained manifest above is ready for review; the tool did not open a PR.

## Verification and local preflight

Start with **[go.busy.app/agents](https://go.busy.app/agents)**, the [catalog author guidance](https://github.com/busy-app/busy-apps-catalog/blob/main/AGENTS.md), [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md) and [Terms for Authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md).

The catalog builds the public source commit with its committed lockfile and direct `busy-cli build`. It does not run our development setup script or use the private Lab. Test that independent build, then run the native emulator checks and inspect the actual captured displays.

With the pinned emulator checkout located as described in [DEVELOPMENT.md](DEVELOPMENT.md), the local checks are:

```bash
WEFT_EMULATOR_DIR="${WEFT_EMULATOR_DIR:-${WEFT_TOOLS_DIR:-$HOME/.cache/studio149-weft}/emulator}"
node "$WEFT_EMULATOR_DIR/packages/server/cli/busy-emulator.mjs" check . --full --json
```

After the final source and screenshots are committed and pushed, run:

```bash
node "$WEFT_EMULATOR_DIR/packages/server/cli/busy-emulator.mjs" submit . --full --json
```

The `submit` command writes local files under `submission/`; it does not open a GitHub PR. Its manifest must reference `https://github.com/Studio-149/Weft.git` and the complete 40-character public commit SHA. A local preflight does not replace the catalog's own isolated build, PR checks, moderation or publication.

## Submission scope and declarations

The catalog PR changes exactly **`applications/dev.studio149.weft/manifest.yml`**. Keep the application source, license, lockfile, app metadata and native PNGs in this source repository. Do not add a prebuilt archive or duplicate appmeta fields in the catalog manifest.

The author checklist is completed from the evidence and the user's session authorization at submission. The author/write-access box must be selected before opening the PR; editing the description alone does not rerun its check. The official template's competition option is separate from ordinary catalog submission.

Use the **Fully AI-generated** disclosure: AI generated the implementation, tests, documentation and original pixel artwork under Studio 149's direction. The code creates and renders the bounded weave, handles physical controls, schedules automatic weaving and saves one local composition. The generated concept board is design material, not a catalog screenshot or packaged asset. Actual testing uses the official emulator; no physical-device test is claimed unless later recorded.

## Dated 2026 contest conditions

The [official contest rules](https://go.busy.app/terms-of-js-apps-contest) permit multiple apps, each as a separate entry in one category. The entry deadline is **7 December 2026 at 23:59 UTC**, or **8 December at 00:59 CET in Munich**. Prize eligibility also requires approval and publication in the catalog by **10 December 2026**; the rules give no exact time for that second condition.

Judging uses the source version referenced in the PR at the entry deadline. Later changes are not judged. For a collaborative entry, the person opening the PR is the entrant and prize recipient. Catalog acceptance and contest results are external decisions.

When a submission is made, record its actual PR link, pinned source SHA, entrant, contest checkbox state and checks here. Preserve published source commits and keep the repository public as required by the catalog terms.

## Sibling submission

[Lights Out PR #309](https://github.com/busy-app/busy-apps-catalog/pull/309) is independent. Its source pin, category, declarations and review state do not transfer to Weft. See the [Lights Out submission record](https://github.com/Studio-149/Lights-Out/blob/main/docs/SUBMISSION.md) for its own status.
