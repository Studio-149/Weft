# Weft catalog submission

Weft 1.0.1 is Studio 149's first Art entry candidate, app ID `dev.studio149.weft`. The public repository contains its source, MIT license, lockfile, launcher icons, five native screenshots and bundled notices. The upstream catalog PR is still to be opened.

## Submission files

- Copy [the prepared manifest](catalog-manifest.yml) to `applications/dev.studio149.weft/manifest.yml` in the catalog fork. This is the single file in the proposed catalog change.
- Use **Add Weft (dev.studio149.weft) 1.0.1** as the title and [the prepared PR body](CATALOG-PR.md) as the description. The technical checklist items reflect the tested candidate. The entrant completes the author, terms and competition declarations in the actual PR.
- [Validation](VALIDATION.md) records the test environment and native captures. [catalog.json](../catalog.json) holds the listing fields and screenshot paths. [catalog-controls.json](catalog-controls.json) holds the four button descriptions.

## Rebuild the submission files

Start from the public source commit identified by the prepared manifest. From a clean checkout, use Node 24 and the app's [documented setup](DEVELOPMENT.md). Run:

```sh
npm run catalog:prepare
```

This runs the pinned official emulator's full local submission preflight, checks the source URL and commit, then adds all four control descriptions from `docs/catalog-controls.json` to the generated manifest. Emulator beta.8 predates the catalog's button descriptions and only accepts its older listing fields in `catalog.json`. The command also places the current author checklist and AI disclosure in `submission/PR-DESCRIPTION.md`. It writes local files. To compare a regenerated manifest with the maintained release copy, use the version of `docs/catalog-manifest.yml` on the main branch.

The catalog builds the pinned public source with the official BUSY CLI and the committed npm lockfile. The private Lab and a prebuilt archive are unnecessary. Native screenshots live under `screenshots/` at that commit. Keep the repository public and retain published source commits.

## Official guidance

Begin each task at [go.busy.app/agents](https://go.busy.app/agents). Recheck the live [Contribution Guide](https://github.com/busy-app/busy-apps-catalog/blob/main/CONTRIBUTING.md), [author terms](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md), and [PR template](https://github.com/busy-app/busy-apps-catalog/blob/main/.github/PULL_REQUEST_TEMPLATE.md) when opening the entry.

Under the [2026 contest rules](https://busy.app/pages/terms-of-js-apps-contest), the entrant opens a separate PR and selects the contest checkbox by 7 December 2026 at 23:59 UTC, or 8 December at 00:59 in Munich. Eligibility for a prize or promo code also requires catalog approval and publication by 10 December. [Lights Out](https://github.com/busy-app/busy-apps-catalog/pull/309) is a separate, published Games entry.
