# Weft

**Every turn leaves a thread.**

A small pixel loom for BUSY Bar, by **Studio 149**. Turn the wheel to weave a ribbon of light, unwind it, and choose the colour of the next thread. Keep one piece on your desk and return to it later.

**Current work:** 0.6.0 playtest build. Weft remains on 0.x for device testing. Version 1.0.0 is reserved for the competition submission; no entry or release has been made. The [validation record](docs/VALIDATION.md) identifies the exact build, native emulator evidence and remaining physical-device checks. [Submission status](docs/SUBMISSION.md) is recorded separately; Weft has not been published in the catalog.

## Three palettes, three saved drawings

Kilim, After Hours and Sea Glass each remember their own drawing and next
colour. An existing single drawing from an older test build opens in the palette
it was last saved under; the other two start empty.

| Where | Control | Action |
| --- | --- | --- |
| BUSY Bar app launcher | Setup | Turn Drawing sound on or off for Weft (off by default) |
| Palette picker | Wheel, then OK or Start | Choose a palette and open its drawing |
| Drawing | Wheel right / left | Draw / undo one column per click |
| Drawing | OK | Pick the next colour; previous strokes stay put |
| Drawing | Start | Start or pause automatic drawing |
| Drawing | Back | Save and open drawing options |
| Drawing options | Wheel, then OK | Resume or Start Fresh |
| Start Fresh confirmation | OK / Back | Clear this palette only / cancel |
| Drawing options / picker | Back | Return to the palette picker / exit Weft |

Turning the wheel pauses Auto. Auto draws with the selected colour, while the
crossing ribbon alternates by design. Auto stops at 72 columns. Drawings reopen
paused. The optional sound gives quiet feedback for manual drawing, colour
selection and a full canvas. In Auto, every visible stitch gets a crisp clack,
with a higher clack in place of the usual one when the crossing ribbon changes
colour. A distinct cue marks the full canvas. Pausing Auto stops the sound.

Weft works entirely on the Bar, without an account, external service or network
setup. If saving fails, Weft keeps the drawing open for a retry rather than
dropping the only copy.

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
