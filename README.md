# Weft

**Every turn leaves a thread.**

A small pixel loom for BUSY Bar, by **Studio 149**. Turn the wheel to weave a ribbon of light, unwind it, and choose the colour of the next thread. Keep one piece on your desk and return to it later.

**Weft 1.0.1** entered the BUSY JS Apps Contest in **Art** on 4 December 2026. Follow [catalog PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326) for review and publication status. The [submission record](docs/SUBMISSION.md) identifies the exact release, and the [validation record](docs/VALIDATION.md) covers its emulator tests.

## Three palettes, one composition

| Palette | Threads |
| --- | --- |
| Kilim | Clay, Oat, Indigo |
| After Hours | Orchid, Cobalt, Amber |
| Sea Glass | Jade, Mint, Pearl |

The front carries the weave. The rear shows the palette, next thread, progress and controls. Palette changes recolour the existing piece; changing the active thread affects future columns.

Actual native emulator output, enlarged for inspection:

![Kilim weave](docs/emulator/13-full-kilim-front@8x.png)

![After Hours weave](docs/emulator/15-full-after-hours-front@8x.png)

![Sea Glass weave](docs/emulator/16-full-sea-glass-front@8x.png)

## Controls

| Where | Control | Action |
| --- | --- | --- |
| Palette menu | Wheel | Select a palette |
| Palette menu | OK or Start | Open the loom |
| Loom | Wheel clockwise / counterclockwise | Weave / unwind one column per detent |
| Loom | OK | Choose the next thread colour |
| Loom | Start | Start or pause gentle automatic weaving |
| Loom | Back | Pause, save and return to the palette menu |
| Palette menu | Back | Save and exit |

Turning the wheel pauses automatic weaving. The canvas holds 72 columns and stops when full. Unwinding removes the newest thread choices; keep unwinding to return to an empty loom. Relaunch restores the piece with automatic weaving paused.

Weft works entirely on the Bar, without an account, external service or network setup. It stores one small composition locally. If saving fails, the rear shows **UNSAVED** and Back retries while keeping the piece open. Holding Back still forces an exit and discards unsaved changes. If the storage API reports a read error, Weft shows **LOAD FAILED**. Back exits, and **New weave** starts a replacement. Stock firmware 1.5.1 can reset a damaged storage file before Weft receives it. In that case the loom opens empty.

## Develop

Begin each BUSY task with **[go.busy.app/agents](https://go.busy.app/agents)** and this repository's [AGENTS.md](AGENTS.md). Use Node 24, then run:

```sh
bash scripts/dev-setup.sh
npm test
npm run smoke
```

Setup restores the locked dependencies and the pinned official emulator. The smoke command typechecks, builds, runs native interaction checks and captures both displays. Full instructions are in [DEVELOPMENT.md](docs/DEVELOPMENT.md).

For the independent package build:

```sh
npm ci --ignore-scripts
npm run typecheck
npm run build
```

The official BUSY builder compiles the TypeScript source into JavaScript and produces `dist/dev.studio149.weft.tgz`. The build needs neither credentials nor the private Lab. The app targets stock firmware 1.5.1 / API 27.16.0 and uses the default 128 KiB heap.

## Design, evidence and publication

- [Product brief and acceptance criteria](docs/APP-BRIEF.md)
- [Native validation record and screenshots](docs/VALIDATION.md)
- [Release follow-up task](docs/FIRST-TASK.md)
- [Changelog](CHANGELOG.md)
- [Catalog listing](CATALOG.md) and [submission record](docs/SUBMISSION.md)
- [Official reference index](docs/REFERENCES.md)
- [Generated concept board](docs/CONCEPT.md)

The concept board records the initial visual direction. The validation record and selected catalog screenshots use actual emulator output. Physical colour and wheel feel are reviewed separately.

## Studio 149

[Lights Out](https://github.com/Studio-149/Lights-Out) is our sibling race-start reaction game. The [private BUSY Bar Lab](https://github.com/Studio-149/BUSY-Bar-Lab) holds optional cross-project planning. Each app has its own identity and independent build.

[MIT license](LICENSE) · [Third-party notices](THIRD-PARTY-NOTICES.md). Weft is an independent Studio 149 app. Its code, tests, documentation and visual implementation were created with AI assistance; publication disclosures are maintained in the submission record.
