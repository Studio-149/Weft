# Weft — app brief

**Direction agreed:** 4 December 2026, Europe/Berlin.  
**Name:** Weft · **Tagline:** Every turn leaves a thread.  
**Repository:** [Studio-149/Weft](https://github.com/Studio-149/Weft)  
**App ID:** `dev.studio149.weft` · **Intended catalog category:** `art`  
**License:** MIT · **Platform:** native BUSY Bar app, stock firmware.

The four-pattern catalog entry targets stock firmware 1.5.1 / API 27.16.0. [Submission status](SUBMISSION.md) links the current entry. Actual emulator and physical verification are recorded separately in [VALIDATION.md](VALIDATION.md).

## Purpose

Make turning the Bar's wheel feel like weaving a small ribbon of light. A person should see a clear relationship between their movement, the new thread and the composition left behind. The result can remain on the desk as a still piece or develop at a gentle automatic pace.

This continues the private Lab's earlier **Signal Loom149** idea. The new name and repository are confirmed. The detailed interaction below is the implementation baseline; physical feedback may refine it without changing the app's purpose.

## First-version scope

Four patterns (Original, Diamond Rug, Herringbone and Patchwork), three palettes, manual weaving and unwinding, Auto, and twelve independently saved drawings. The app operates offline. The front carries the artwork; the rear can show the current palette, thread, progress and controls in grayscale.

| Palette | Initial art direction |
| --- | --- |
| Kilim | Clay, Oat, Indigo: brick red, warm cream and indigo |
| After Hours | Orchid, Cobalt, Amber: violet, electric blue and amber |
| Sea Glass | Jade, Mint, Pearl: turquoise, pale green and soft white |

Treat the concept board's glow, dimensions, typography and fine details as illustration. Choose final colours and geometry from native-pixel captures and physical playtesting.

## Controls and state

Launch into a palette menu with the saved palette selected. The menu is also the route back to changing palettes; no hidden long-press or button combination is required.

| State | Input | Result |
| --- | --- | --- |
| Menu | Wheel | Move between the three palettes |
| Menu | OK or Start | Open the pattern picker |
| Pattern picker | Wheel, then OK or Start | Preview and open a pattern in the chosen palette |
| Menu | Back | Save and exit |
| Loom | Wheel clockwise | Add columns using the current thread colour |
| Loom | Wheel counterclockwise | Remove the newest columns |
| Loom | OK | Cycle the next thread colour within the current palette |
| Loom | Start | Toggle automatic weaving / pause |
| Loom | Back | Pause, save and open drawing options |
| Drawing options | Wheel, then OK | Resume, Start Fresh or Pattern |
| Drawing options | Back | Return to the palette menu |

Manual wheel input pauses auto-weave before changing the composition, so the hand's result is predictable. Changing the thread while auto-weaving can affect the next column; it must not recolour columns already woven. Changing palette or pattern opens a separate slot and does not recolour or replace existing work.

### A finite canvas

The first version uses **72 stored column choices**, one for each front-screen column. Keep an ordered history of the columns actually woven. Clamp progression between empty and full. A positive delta at full does nothing; a negative delta at empty does nothing. Auto-weave stops at full and leaves the completed piece visible.

Unwinding deletes the newest choices. Weaving again creates new columns with the currently selected thread; there is no hidden redo stack. This bounded model avoids an endlessly growing history. Continuous scrolling fabric and a gallery are out of scope.

### Persistence

Keep one versioned local record per palette-pattern slot: palette, pattern, active thread and at most 72 column choices. Restore it after relaunch with auto-weave paused. Validate array length, integer ranges and the schema version before use. Corrupt or unsupported data returns to a safe initial composition without preventing launch.

Save after a quiet period, about every four seconds during active Auto, and on deliberate pause, menu or exit. Changes can be coalesced; do not write after every rendered frame. If persistence fails, retain the in-memory piece and avoid repeated immediate retries. The rear shows UNSAVED, and a failed Back retry keeps the menu open. Clear that indication only after a successful save. Firmware long Back deliberately forces exit and loses unsaved changes.

A read failure is distinct from a malformed composition: show LOAD FAILED, leave the unread stored piece untouched during palette browsing, and allow Back to exit. Only an explicitly confirmed Start Fresh replaces the selected slot. Malformed or unsupported composition values still recover to an empty loom as described above.

## Milestones

### M0 — completed development and interaction probe

The 0.1.0 baseline established the independent TypeScript-to-JavaScript build, one coarse weave, palette menu, basic controls, bounded state and emulator path. The probe tested the relationship between the hand and the screen. Its presence does not mean visual design or hardware acceptance is complete.

Its six model tests and 21 native checks are recorded in the validation history. Extend that work instead of restarting the scaffold.

### M1 — first-release candidate

Refine interlacing, legibility, colour choice and feedback at native resolution. The release work adds named threads, clearer progress and mode information, visible save-failure feedback and native boundary/recovery checks. Preserve the controls and saved composition format. Prepare original icons, clear instructions, native catalog screenshots and the listing. Use [VALIDATION.md](VALIDATION.md) to distinguish completed checks from remaining physical review.

### M2 — catalog submission

Choose a tested public commit, run the current catalog preflight and prepare the single catalog manifest from [catalog.json](../catalog.json). Record exact versions and evidence. Follow the user's authorization for submission; release preparation is not itself a contest entry. Keep the actual status in [SUBMISSION.md](SUBMISSION.md).

## Acceptance criteria

1. A wheel step has a visible, consistent effect; reverse movement unwinds the actual latest columns.
2. Empty/full boundaries and rapid consecutive wheel detents remain bounded, and auto-weave stops at full.
3. Palette selection and next-thread selection are distinguishable and behave as documented.
4. Only one draw is outstanding; input does not build an unbounded queue of display work.
5. Returning to the menu or exiting prevents future automatic steps and stale redraws.
6. Relaunch restores the piece with auto mode paused; malformed saved data cannot break launch.
7. Typecheck, tests and direct official build pass. The official emulator runs the app without unexplained errors.
8. Native captures are readable at 72×16 and 160×80; physical feel is reported separately from emulator evidence.

## Related work

[Lights Out](https://github.com/Studio-149/Lights-Out) provides sibling project experience with the official build and input lifecycle. Its timing, scoring and reaction-button rules do not apply here. The [private Lab](https://github.com/Studio-149/BUSY-Bar-Lab) remains optional planning context.
