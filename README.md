# Weft

**Every turn leaves a thread.**

A pixel loom for BUSY Bar, by **Studio 149**. Turn the wheel to weave a ribbon of light, unwind it, and choose the colour of the next thread. Weft is designed to work entirely on the Bar and keep one composition locally.

**Status:** 0.1.0 development baseline. The first prototype establishes the interaction and build path; visual polish and physical-device acceptance remain development work. See [VALIDATION.md](docs/VALIDATION.md) for what has actually been exercised. Weft has not been submitted to the catalog or competition.

## The first version

One weave, three palettes, and one saved composition:

- **Kilim:** brick red, warm cream and indigo.
- **After Hours:** violet, electric blue and amber.
- **Sea Glass:** turquoise, pale green and soft white.

| Where | Control | Intended action |
| --- | --- | --- |
| Palette menu | Wheel | Select a palette |
| Palette menu | OK or Start | Open the loom |
| Loom | Wheel clockwise / counterclockwise | Weave / unwind |
| Loom | OK | Choose the next thread colour within the palette |
| Loom | Start | Start or pause gentle automatic weaving |
| Loom | Back | Pause and return to the palette menu |
| Palette menu | Back | Save and exit |

The canvas is finite: 72 columns. Weaving stops at the right edge; unwinding removes the newest column. Automatic weaving pauses when the canvas is full. Selecting another palette recolours the same composition; changing the active thread affects future columns. The [app brief](docs/APP-BRIEF.md) defines these semantics and the development milestones.

## Develop

Start with **[go.busy.app/agents](https://go.busy.app/agents)** and this repository's [AGENTS.md](AGENTS.md). Use Node 24, then run:

```sh
npm ci
npm test
npm run typecheck
npm run build
```

The build produces `dist/dev.studio149.weft.tgz`. TypeScript is the authoring language; the official BUSY builder packages JavaScript for the device. This app's build needs neither credentials nor the private Lab.

Read [DEVELOPMENT.md](docs/DEVELOPMENT.md) for the environment and emulator procedure. The [next development task](docs/FIRST-TASK.md) is ready to copy into a new coding session; inspect the current implementation before extending it.

## Design and verification

- [Product brief and acceptance criteria](docs/APP-BRIEF.md)
- [Concept board and its limits](docs/CONCEPT.md)
- [Validation record](docs/VALIDATION.md)
- [Official reference index](docs/REFERENCES.md)
- [Catalog and contest preparation](docs/SUBMISSION.md)

The concept board illustrates a direction. Catalog screenshots must come from the physical Bar or official emulator.

The current native interaction probe, captured from the official emulator:

![Weft 0.1.0 paused composition, enlarged native front pixels](docs/emulator/07-paused-front@8x.png)

Its functional baseline is verified; the next task refines the coarse weave into the intended visual identity.

## Studio 149

[Lights Out](https://github.com/Studio-149/Lights-Out) is our sibling race-start reaction game. The [private BUSY Bar Lab](https://github.com/Studio-149/BUSY-Bar-Lab) holds optional cross-project planning and shared tooling. Each app has its own identity and independent build.

[MIT license](LICENSE). Weft is an independent Studio 149 app.
