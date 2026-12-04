# Changelog

## 1.0.1 — 4 December 2026

- Retry interrupted display updates after one second, even on the idle menu. Restore the current composition after a lost display acknowledgement.
- Include the Studio 149 and third-party license notices in the installable package.
- Describe all four physical inputs on the catalog page.
- Document how firmware handles a damaged storage file and verify that behavior in the native emulator.

## 1.0.0 — first release candidate

- Reworked the front display into a woven textile with visible interlacing and a quiet empty canvas.
- Added named thread feedback for Kilim, After Hours and Sea Glass, plus clearer progress and mode information on the rear screen.
- Preserved one-column wheel control, real undo history, automatic weaving, full-canvas pause and one saved composition.
- Added visible save/read failure feedback, kept unsaved pieces open for retry, and suppressed app writes after a thrown storage read error until the user chose New weave.
- Retained the original native app icons and prepared native catalog screenshots and listing text.
- Sent only changed display elements and paced automatic weaving around completed draws.
- Expanded verification around the native canvas boundaries, automatic stop, manual interruption, palette changes, storage recovery and runtime failures.

See [VALIDATION.md](docs/VALIDATION.md) for the observed results and the remaining physical-device review. A source version is not a catalog publication; [SUBMISSION.md](docs/SUBMISSION.md) records that separately.

## 0.1.0 — 4 December 2026

- Established the independent native TypeScript-to-JavaScript project, pinned tooling and default 128 KiB runtime.
- Implemented the first finite weave, three-palette menu, thread selection, forward/reverse input, automatic weaving and validated local persistence.
- Added six model tests, 21 official-emulator checks, native screenshots and a passing GitHub Actions workflow.
- Recorded the product brief and generated concept board as separate design material.
