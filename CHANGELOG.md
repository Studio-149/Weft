# Changelog

## 1.0.2 — Four-pattern release (published 7 December 2026)

[Catalog publication receipt](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7484051474) · [Threads demo](https://www.threads.com/@btutal/post/DgpoSHwiD9x). The published source remains `893ae1fb7d94750142ea8dd498eb2f64306a782b`; publication documentation does not introduce a new application version.

- Brings the tested draw-first experience to the catalog entry: four patterns, three palettes, and twelve separate local drawings.
- Includes synchronized optional stitch, motif-lock, colour-change and undo audio, plus checkpointed Auto.
- Includes native captures of all four finished patterns and three rear-display views.
- Carries forward the 1.0.1 display-recovery fixes, bundled license notices, catalog tooling and damaged-storage check.

## 1.0.1 — 4 December 2026

- Retry interrupted display updates after one second, even on the idle menu. Restore the current composition after a lost display acknowledgement.
- Include the Studio 149 and third-party license notices in the installable package.
- Describe all four physical inputs on the catalog page.
- Document how firmware handles a damaged storage file and verify that behavior in the native emulator.

## 0.9.1 — Auto checkpoints

- Save about every four seconds while Auto is weaving, in addition to the
  existing idle, pause, Back and completion saves.
- Resume a checkpoint paused after interruption. Preserve the four patterns,
  twelve drawing slots, wheel controls and sound timing.
- Patch Vite to 8.1.6 for development and enable hosted CI on the review branch.
- Refresh the catalog copy and native screenshots for the four-pattern app.

## 0.9.0 — Tactile motifs

- Diamond Rug, Herringbone and Patchwork have a moving shuttle and visible
  motif locks. Loose stitches settle into full contrast as the motif closes.
- A dry click, deeper motif lock and soft undo follow the frame, for both
  manual and automatic weaving. Original and all drawing saves are unchanged.

## 0.8.1 — Matching picker cards

- The pattern picker uses the palette picker layout: name and dots at left,
  woven swatch at right. The drawing still uses the entire front display.

## 0.8.0 — Full-pattern picker

- Choose a palette first, then browse four full-screen pattern previews.
- Added Herringbone and Patchwork, each with a separate drawing in every palette.
- Preserved Original and Diamond Rug saves and the Auto colour accent.

## 0.7.0 — Diamond Rug

- Added a full-height rug pattern with its own blank canvas and independent save in each palette.
- Back → Pattern previews and opens either pattern. Returning to Original brings back the original piece.

## 0.6.0 — Auto colour accent

- Auto replaces the ordinary clack with a higher one on a visible crossing-ribbon colour change, never playing both.
- The wheel, manual colour cue, settings and drawing storage stay unchanged.

## 0.5.0 — tactile Auto feedback

- One crisp clack per visible Auto stitch instead of intermittent soft taps. The completion cue follows the last rendered stitch.
- Pausing Auto stops new clacks. Drawing sound stays optional in native Setup, and saves are unchanged.

## 0.4.0 — optional Auto rhythm

- Auto plays a soft tap after its first visible stitch and every four stitches thereafter when Drawing sound is on. Pausing stops the rhythm.
- Sound stays in native Setup, off by default. Drawings and settings use the same storage.

## 0.3.0 — separate palette drawings

- Restored the colourful Kilim, After Hours and Sea Glass picker.
- Gave each palette independent drawing and colour state; the earlier saved drawing opens under its original palette.
- Moved Drawing sound into the stock BUSY Bar Setup.
- Moved Start Fresh into the chosen drawing’s options. Cancelling leaves it intact; accepting cannot erase another palette.

## 0.2.0 — clearer first use

- Added a Draw-first menu and an on-device `TURN TO DRAW` cue.
- Separated Palette from New Drawing, which asks before replacing the current save.
- Added optional original quiet audio with silent Auto steps and no global volume changes.
- Preserved the existing composition and palette across upgrade.

## 1.0.0 — first release candidate

- Reworked the front display into a woven textile with visible interlacing and a quiet empty canvas.
- Added named thread feedback for Kilim, After Hours and Sea Glass, plus clearer progress and mode information on the rear screen.
- Preserved one-column wheel control, real undo history, automatic weaving, full-canvas pause and one saved composition.
- Added visible save/read failure feedback, kept unsaved pieces open for retry, and protected unread saves until an explicit new-weave action.
- Retained the original native app icons and prepared native catalog screenshots and listing text.
- Sent only changed display elements and paced automatic weaving around completed draws.
- Expanded verification around the native canvas boundaries, automatic stop, manual interruption, palette changes, storage recovery and runtime failures.

See [VALIDATION.md](docs/VALIDATION.md) for the observed results and the remaining physical-device review. A source version is not a catalog publication; [SUBMISSION.md](docs/SUBMISSION.md) records that separately.

## 0.1.0 — 4 December 2026

- Established the independent native TypeScript-to-JavaScript project, pinned tooling and default 128 KiB runtime.
- Implemented the first finite weave, three-palette menu, thread selection, forward/reverse input, automatic weaving and validated local persistence.
- Added six model tests, 21 official-emulator checks, native screenshots and a passing GitHub Actions workflow.
- Recorded the product brief and generated concept board as separate design material.
