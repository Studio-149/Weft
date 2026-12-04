# Weft catalog submission

Weft 1.0.1 is Studio 149's first Art entry candidate, app ID `dev.studio149.weft`. The public repository contains its source, MIT license, lockfile, launcher icons, five native screenshots and bundled notices. The upstream catalog PR is still to be opened.

## Verified candidate

| Item | Evidence |
| --- | --- |
| Public source commit | [e523ac1c6944d98fe3219b881f2dd4526ed062d0](https://github.com/Studio-149/Weft/commit/e523ac1c6944d98fe3219b881f2dd4526ed062d0) |
| Release tests | 24 focused tests, 40 official-emulator checks, four clean exits and 18 front/rear capture pairs |
| Fresh CI | [Verify this exact source](https://github.com/Studio-149/Weft/actions/runs/47406185586) |
| Pinned emulator preflight | [54 passed, zero failures, zero warnings](catalog-preflight.json). Five checks apply in the upstream PR or build context, and seven are inapplicable. |
| Current catalog checks | [Catalog revision d4fbe57](https://github.com/busy-app/busy-apps-catalog/commit/d4fbe5740c12ad95ac48b26e15262415c1298002). The corrected manifest, Art category, four button descriptions, resolved listing, repacked archive, JavaScript imports, icons and native media passed the applicable local checks. |
| Installable package | 11,212 bytes in the recorded run. SHA-256 `9d5a5bcc78356dc02e5eb3d7637354cd4f18ea25a1b565ab0131c0c15fff63ee`. The archive includes the original loom icons and MIT notices for the distributed code. |

The preflight JSON records the official tool's output before the compatibility step adds the button cards. The prepared YAML below is the file checked against the current catalog.

## Submission files

- Copy [the prepared manifest](catalog-manifest.yml) to `applications/dev.studio149.weft/manifest.yml` in the catalog fork. This is the single file in the proposed catalog change.
- Use **Add Weft (dev.studio149.weft) 1.0.1** as the title and [the prepared PR body](CATALOG-PR.md) as the description. The technical checklist items reflect the tested candidate. The entrant completes the author, terms and competition declarations in the actual PR.
- [Validation](VALIDATION.md) records the test environment and native captures. [catalog.json](../catalog.json) holds the listing fields and screenshot paths. [catalog-controls.json](catalog-controls.json) holds the four button descriptions.

## Rebuild the submission files

In a clean checkout of the [pinned source commit](https://github.com/Studio-149/Weft/commit/e523ac1c6944d98fe3219b881f2dd4526ed062d0), use Node 24. Restore the dependencies and emulator, build the installable archive, then prepare the catalog files. [Development setup](DEVELOPMENT.md)

```sh
npm run setup
npm run build
npm run catalog:prepare
```

This runs the pinned official emulator's full local submission preflight, checks the source URL and commit, then adds all four control descriptions from `docs/catalog-controls.json` to the generated manifest. Emulator beta.8 predates the catalog's button descriptions and only accepts its older listing fields in `catalog.json`. The command also places the current author checklist and AI disclosure in `submission/PR-DESCRIPTION.md`. A fresh checkout using these three commands reproduced the maintained manifest and PR body byte-for-byte. The command writes local files under `submission/`.

The catalog builds the pinned public source with the official BUSY CLI and the committed npm lockfile. The private Lab and a prebuilt archive are unnecessary. Native screenshots live under `screenshots/` at that commit. Keep the repository public and retain published source commits.

## Official guidance

Begin each task at [go.busy.app/agents](https://go.busy.app/agents). Recheck the live [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md), [author terms](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md), and [PR template](https://github.com/busy-app/busy-apps-catalog/blob/main/.github/PULL_REQUEST_TEMPLATE.md) when opening the entry.

Under the [2026 contest rules](https://busy.app/pages/terms-of-js-apps-contest), the entrant opens a separate PR and selects the contest checkbox by 7 December 2026 at 23:59 UTC, or 8 December at 00:59 in Munich. Eligibility for a prize or promo code also requires catalog approval and publication by 10 December. [Lights Out](https://github.com/busy-app/busy-apps-catalog/pull/309) is a separate, published Games entry.
