# Weft

**Every turn leaves a thread.**

A small pixel loom for BUSY Bar, by **Studio 149**. Turn the wheel to weave a ribbon of light, unwind it, and choose the colour of the next thread. Keep a separate drawing for each palette and pattern, and return to any of them later.

**Weft 1.0.2 is published** in the BUSY Bar Catalog (Art) since 7 December 2026. [Get Weft](https://apps.busy.app/apps/dev.studio149.weft) · [Threads demo](https://www.threads.com/@btutal/post/DgpoSHwiD9x) · [Publication receipt](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7484051474). See [validation](docs/VALIDATION.md) and [release record](docs/SUBMISSION.md).

## Three palettes, four patterns, twelve drawing slots

Pick a palette, then use the wheel to preview **Original, Diamond Rug, Herringbone
or Patchwork**. Like the palette picker, it shows the name and position on the left
and a swatch on the right. The opened drawing keeps the full display.
Each palette and pattern has its own drawing. A combination you've never opened
starts blank, and the Bar remembers the last pattern used in each palette.
Existing Original and Diamond Rug drawings stay where they were.

[Native screenshots of all four patterns and the rear display](screenshots).

| Where | Control | Action |
| --- | --- | --- |
| BUSY Bar app launcher | Setup | Turn Drawing sound on or off for Weft (off by default) |
| Palette picker | Wheel, then OK or Start | Choose a palette and go to the pattern picker |
| Drawing | Wheel right / left | Draw / undo one column per click |
| Drawing | OK | Pick the next colour; previous strokes stay put |
| Drawing | Start | Start or pause automatic drawing |
| Drawing | Back | Save and open drawing options |
| Drawing options | Wheel, then OK | Resume, Start Fresh, or Pattern |
| Pattern | Wheel, then OK or Start | Preview and open the pattern’s separate drawing |
| Start Fresh confirmation | OK / Back | Clear this drawing only / cancel |
| Pattern picker | Back | Return to the palette picker or drawing options |
| Drawing options / palette picker | Back | Return to the palette picker / exit Weft |

Turning the wheel pauses Auto. Auto draws with the selected colour, while the
crossing ribbon alternates by design. Auto stops at 72 columns, checkpoints about
every four seconds while it is weaving, and saves when paused normally. Drawings
reopen paused. The optional sound gives quiet feedback for manual drawing, colour
selection and a full canvas. In Auto, every visible stitch gets a crisp clack,
with a higher clack in place of the usual one when the crossing ribbon changes
colour in Original. On Diamond Rug, Herringbone and Patchwork, the shuttle
travels across the pattern and unfinished stitches sit a shade darker. A
motif snaps into full contrast when it closes, with a deeper clack in place
of the normal stitch; undo gives a softer tick. The wheel and Auto use the
same visible timing. The full canvas has its own cue. Pausing Auto stops the sound.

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
