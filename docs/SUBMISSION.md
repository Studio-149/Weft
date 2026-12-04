# Weft catalog submission

On 4 December 2026 at 20:30 CET (19:30 UTC), `btutal` opened [catalog PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326) to enter Weft 1.0.1 in **Art**. The app ID is `dev.studio149.weft`. The entrant selected all eight checklist items on opening, including the contest opt-in. The PR discloses the app as **Fully AI-generated** and identifies the official BUSY Bar Emulator as the test device.

[The catalog change](https://github.com/busy-app/busy-apps-catalog/pull/326/files) adds only `applications/dev.studio149.weft/manifest.yml`. The [fork commit](https://github.com/btutal/busy-apps-catalog/commit/1769eeaf06c672e2ad32cde6b738c605d916e7ff) records the file submitted from `btutal:add-weft` to `busy-app:main`.

The upstream [validation workflow](https://github.com/busy-app/busy-apps-catalog/actions/runs/47409136358) completed successfully. The [catalog report](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7422031528) records 12 manifest, 22 build, 22 package and 6 catalog checks passed. A moderator still needs to verify the entrant’s write access to the organization-owned source repository. Catalog approval and publication are pending.

## Submitted release

| Item | Evidence |
| --- | --- |
| Public source commit | [e523ac1c6944d98fe3219b881f2dd4526ed062d0](https://github.com/Studio-149/Weft/commit/e523ac1c6944d98fe3219b881f2dd4526ed062d0) |
| Release tests | 24 focused tests, 40 official-emulator checks, four clean exits and 18 front/rear capture pairs |
| Fresh CI | [Verify this exact source](https://github.com/Studio-149/Weft/actions/runs/47406185586) |
| Pinned emulator preflight | [54 passed, zero failures, zero warnings](catalog-preflight.json). Five checks apply in the upstream PR or build context, and seven are inapplicable. |
| Local catalog checks | [Catalog revision d4fbe57](https://github.com/busy-app/busy-apps-catalog/commit/d4fbe5740c12ad95ac48b26e15262415c1298002). The corrected manifest, Art category, four button descriptions, resolved listing, repacked archive, JavaScript imports, icons and native media passed the applicable local checks. |
| Installable package | 11,212 bytes in the recorded run. SHA-256 `9d5a5bcc78356dc02e5eb3d7637354cd4f18ea25a1b565ab0131c0c15fff63ee`. The archive includes the original loom icons and MIT notices for the distributed code. |

The preflight JSON records the official tool's output before the compatibility step adds the button cards. The submitted YAML includes all four button descriptions.

## Submission files

- [Catalog manifest](catalog-manifest.yml) is the exact file submitted in PR #326.
- [PR text template](CATALOG-PR.md) preserves the reproducible pre-filing version, with the three entrant declarations left open. The [filed PR](https://github.com/busy-app/busy-apps-catalog/pull/326) records the completed checklist.
- [Validation](VALIDATION.md) records the test environment and native captures. [catalog.json](../catalog.json) holds the listing fields and screenshot paths. [catalog-controls.json](catalog-controls.json) holds the four button descriptions.

## Rebuild the submission files

In a clean checkout of the [pinned source commit](https://github.com/Studio-149/Weft/commit/e523ac1c6944d98fe3219b881f2dd4526ed062d0), use Node 24. Restore the dependencies and emulator, build the installable archive, then prepare the catalog files. [Development setup](DEVELOPMENT.md)

```sh
npm run setup
npm run build
npm run catalog:prepare
```

This runs the pinned official emulator's full local submission preflight, checks the source URL and commit, then adds all four control descriptions from `docs/catalog-controls.json` to the generated manifest. Emulator beta.8 predates the catalog's button descriptions and only accepts its older listing fields in `catalog.json`. The command also places the current author checklist and AI disclosure in `submission/PR-DESCRIPTION.md`. A fresh checkout using these three commands reproduced the maintained manifest and pre-filing PR template byte-for-byte. The command writes local files under `submission/`.

The catalog builds the pinned public source with the official BUSY CLI and the committed npm lockfile. The private Lab and a prebuilt archive are unnecessary. Native screenshots live under `screenshots/` at that commit. Keep the repository public and retain published source commits.

## Official guidance

Begin each task at [go.busy.app/agents](https://go.busy.app/agents). Recheck the live [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md), [author terms](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md), and [PR template](https://github.com/busy-app/busy-apps-catalog/blob/main/.github/PULL_REQUEST_TEMPLATE.md) when reviewing or updating the entry.

Under the [2026 contest rules](https://busy.app/pages/terms-of-js-apps-contest), the entrant opens a separate PR and selects the contest checkbox by 7 December 2026 at 23:59 UTC, or 8 December at 00:59 in Munich. Eligibility for a prize or promo code also requires catalog approval and publication by 10 December. [Lights Out](https://github.com/busy-app/busy-apps-catalog/pull/309) is a separate, published Games entry.
