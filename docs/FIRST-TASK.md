# Next development task

This prompt starts from the repository's existing development baseline. It is not a request to recreate the app. Before using it, read [VALIDATION.md](VALIDATION.md) to identify what the current commit already implements and verifies.

## Ready-to-use prompt

```text
Continue Weft in Studio-149/Weft. Read AGENTS.md, README.md, docs/APP-BRIEF.md,
docs/DEVELOPMENT.md and docs/VALIDATION.md. Fetch https://go.busy.app/agents
and follow its current applicable guidance. Inspect the existing implementation;
preserve the name Weft and app ID dev.studio149.weft. Do not scaffold over it.

The goal is to refine the existing 0.1.0 probe into the first polished native
BUSY Bar pixel loom. Preserve working controls and persistence. The scope remains
one recognizable weave, Kilim/After Hours/Sea Glass palettes, clockwise weaving and counterclockwise
unwinding, OK choosing the next thread colour, Start toggling gentle automatic
weaving, and one composition saved locally. Palette selection belongs in the
menu. Back from the loom pauses and returns to that menu; Back in the menu saves
and exits. Follow the brief's finite 72-column canvas and persistence semantics.

Begin by running the existing tests, typecheck, direct BUSY build and documented
official-emulator scenario. Inspect native front/rear captures and logs. Improve
one concrete weakness in the visual or input experience before adding features.
Keep one display request in flight, coalesce pending work, bound memory and save
infrequently. The app stays offline and builds without the private Lab.

Use the existing verification to identify gaps; do not reimplement working M0
features. Prioritize readable interlacing, useful thread feedback, physical
wheel feel, refinement of the existing original icons and real native catalog screenshots. Add quality
hardening only for a concrete remaining risk.

Confirm forward/reverse input, empty/full boundaries, rapid consecutive encoder
detents, palette versus thread selection, auto-pause, Back, clean exit, relaunch
and malformed saved data. Capture actual emulator output. Do not use the generated
concept board as a screenshot or claim a physical test that has not happened.

Deliver the implemented changes, exact commands and versions tested, screenshots,
updated VALIDATION.md, and remaining physical feedback questions. Keep scope to
this first weave. Prepare catalog assets only after the core interaction is sound;
use the user's current session authorization for any external submission.
```

## First physical review

The most useful question is: **does one turn visibly create something you want to keep making?** Check that the weave reads as interlaced threads at normal viewing distance, that reversing feels natural, and that changing the active colour is understandable. The emulator establishes functional behavior; the physical Bar establishes the feel and colour judgment.
