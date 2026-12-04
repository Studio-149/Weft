# Weft catalog and contest preparation

**Status: not submitted.** The active 0.x review build is on
[weft-draw-first](https://github.com/Studio-149/Weft/tree/weft-draw-first).
Do not submit a playtest build. **1.0.0 is reserved for the authorized
competition entry.** The old one-pattern 1.0.0 draft in the history of
`main` is superseded and must not be used.

| Item | Value |
| --- | --- |
| App | Weft |
| ID | `dev.studio149.weft` |
| Category | `art` |
| Author source | [Studio-149/Weft](https://github.com/Studio-149/Weft) |
| License | MIT |

## Review materials

- [Validation](VALIDATION.md) separates reproducible emulator results from physical installation or listening.
- [Catalog listing](../CATALOG.md), [metadata](../catalog.json), and [native screenshots](../screenshots) show the four-pattern app.
- Tested source (0.9.1): [`b8dd6e75483ccbe88d093b188c7b12fbaa2b6d1a`](https://github.com/Studio-149/Weft/commit/b8dd6e75483ccbe88d093b188c7b12fbaa2b6d1a). The [review manifest](catalog-manifest.yml) points to this exact public build, not the final submission.
- [PR draft and AI disclosure](CATALOG-PR.md) leave all author and contest declarations unchecked.

## Authorized release checklist

1. Recheck the [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md), [Terms for Authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and [contest rules](https://busy.app/pages/terms-of-js-apps-contest). Confirm the entrant, author rights, terms and contest opt-in; preparing a draft is not consent.
2. On the exact release source, keep the same app ID and set `1.0.0` in the app manifest, package.json and package-lock.json. Verify a clean `npm ci --ignore-scripts`, `npm test`, `npm run typecheck`, the direct official `busy-cli build` (via `npm run build`), and the native emulator suite. Use `WEFT_CAPTURE_CATALOG=1 npm run smoke` to verify screenshot provenance against the record.
3. Put the final full public source SHA into the catalog manifest, not a tag or a branch. Run the official local check against the built release checkout, and generate the submission files only after the release commit is public:

   ```sh
   node "$WEFT_EMULATOR_DIR/packages/server/cli/busy-emulator.mjs" check . --full --json
   node "$WEFT_EMULATOR_DIR/packages/server/cli/busy-emulator.mjs" submit . --full --json
   ```

   The second command writes local files under `submission/`; it does not open a GitHub PR. For the catalog PR, change only `applications/dev.studio149.weft/manifest.yml`. Do not add a prebuilt archive or duplicate the app manifest fields.
4. Record the actual catalog PR, public source SHA, hosted CI, and contest checkbox state. The catalog's own isolated checks, moderation and publication remain separate.

## Contest timing

The official cutoff is **7 December 2026 at 23:59 UTC** (8 December at 00:59 CET in Munich). Prize eligibility also requires approval and publication by **10 December 2026**. Judging uses the source version that the PR references at the deadline. The person opening the PR is the entrant.

[Lights Out PR #309](https://github.com/busy-app/busy-apps-catalog/pull/309) is independent; its declarations and review state do not transfer to Weft.
