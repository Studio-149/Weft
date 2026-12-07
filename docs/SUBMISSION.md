# Weft catalog submission and publication

[Catalog PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326) is
Studio 149’s Art entry for Weft (`dev.studio149.weft`, MIT). Version 1.0.2
pins the [verified four-pattern source `893ae1f`](https://github.com/Studio-149/Weft/commit/893ae1fb7d94750142ea8dd498eb2f64306a782b). The [source CI run](https://github.com/Studio-149/Weft/actions/runs/47420464512) passed the focused tests, official emulator suite, and package checks.
The upstream PR’s manifest is authoritative for the exact submitted commit
and review state. A PR update does not itself publish the app.

- [Validation](VALIDATION.md) records the release checks and the provenance of the captures.
- [Catalog listing](../CATALOG.md), [metadata](../catalog.json), and [native screenshots](../screenshots) describe the four-pattern build.
- The [author declarations already submitted](https://github.com/busy-app/busy-apps-catalog/pull/326) are kept on the existing PR.

## Publication — 7 December 2026

The moderator approved [PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326#pullrequestreview-6222379619), which merged at 13:47:30 UTC (14:47:30 CET). The [official publication receipt](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7484051474) followed at 13:48:26 UTC (14:48:26 CET), confirming publication of Weft 1.0.2 from the unchanged submitted source pin `893ae1fb7d94750142ea8dd498eb2f64306a782b`.

- [BUSY Catalog listing](https://apps.busy.app/apps/dev.studio149.weft) · [Official Catalog API record](https://cloud.busy.app/api/catalog/v1/applications/dev.studio149.weft)
- [Public Threads contest demo](https://www.threads.com/@btutal/post/DgpoSHwiD9x) — linked by the entrant in [the PR on 7 December](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7484965523). The URL is sourced from that public author comment; independent playback of the video is not established by this record.

Contest participation remains selected. The hosted report's organization write-access warning is historical review evidence, not an outstanding publication blocker. Keep the published source and native assets immutable; later documentation-only commits do not change the published package. No version bump or new submission is needed for this record.

## Historical review — 5 December 2026

At that review snapshot, [PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326) was open. The [catalog bot](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7422031528) reported 12 manifest, 22 build, 22 package and 6 catalog checks passing. Its warning asks a moderator to verify the entrant’s write access to Studio 149’s source repository. The PR already links [btutal’s commit on the app’s main branch](https://github.com/Studio-149/Weft/commit/65ab5e5d98e03b690cd8c5bd25adde8789c40db5) as evidence for that review.

## Reproduce the release checks

Use Node 24 and the pinned tools in [Development](DEVELOPMENT.md):

```sh
export WEFT_EMULATOR_DIR="${WEFT_EMULATOR_DIR:-${WEFT_TOOLS_DIR:-$HOME/.cache/studio149-weft}/emulator}"
bash scripts/dev-setup.sh
npm test
npm run typecheck
WEFT_CAPTURE_CATALOG=1 npm run smoke
node "$WEFT_EMULATOR_DIR/packages/server/cli/busy-emulator.mjs" check . --full --json
```

The optional catalog capture pass uses the stock emulator controls to create
full 72-column drawings in all four patterns and captures both displays.
From a clean checkout, `npm run catalog:prepare` writes the one-file catalog submission and PR template to `submission/`. Source and native screenshots are pinned together in this repository. The checked-in [manifest snapshot](catalog-manifest.yml) records the last synchronized upstream pin.

The [contest deadline](https://busy.app/pages/terms-of-js-apps-contest) is
December 7 at 23:59 UTC. Weft was published before that cutoff. Contest judging and results are separate from publication.
