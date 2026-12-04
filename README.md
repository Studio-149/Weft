# Weft

**Every turn leaves a thread.**

A small pixel loom for BUSY Bar, by **Studio 149**. Turn the wheel to weave a ribbon of light, unwind it, and choose the colour of the next thread. Keep one piece on your desk and return to it later.

**Current work:** 0.2.0 first-use improvement. Weft remains on 0.x for device testing. Version 1.0.0 is reserved for the competition submission; no entry or release has been made. The [validation record](docs/VALIDATION.md) identifies the exact build, native emulator evidence and remaining physical-device checks. [Submission status](docs/SUBMISSION.md) is recorded separately; Weft has not been published in the catalog.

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
| Home | Wheel, then OK | Choose Draw, Palette, New Drawing or Sound |
| Empty drawing | Turn right | Start drawing where the front says **TURN TO DRAW** |
| Drawing | Wheel right / left | Draw / undo one column per click |
| Drawing | OK | Pick the next colour; previous strokes stay put |
| Drawing | Start | Start or pause automatic drawing |
| Palette | Turn, then OK | Recolour the same saved drawing and return to it |
| New Drawing | OK / Back | Confirm a blank drawing / cancel and keep the old one |
| Sound | OK | Toggle quiet clicks for this app only (off by default) |
| Drawing / Home | Back | Save and return to Home / save and exit |

Turning the wheel pauses Auto. Auto draws with the selected colour, while the
crossing ribbon alternates by design. Auto stops at 72 columns. New Drawing
keeps the palette and replaces the old composition only after a successful
save. Sound gives short feedback for manual drawing, colour selection and a
full canvas; it does not click on each Auto step. An existing drawing opens
paused, using the same save as Weft 1.0.

Weft works entirely on the Bar, without an account, external service or network setup. It stores one small composition locally. If saving fails, the rear shows **UNSAVED** and Back retries while keeping the piece open. Holding Back still forces an exit and discards unsaved changes. If an existing save cannot be read, browsing palettes leaves it untouched; the error menu offers an explicit **New weave** action.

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
