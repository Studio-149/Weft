# Unsubmitted catalog PR draft

Suggested title: **Add Weft — a pixel loom for BUSY Bar**

This draft is stored for review. It is not a submission or an author attestation. The [prepared manifest](catalog-manifest.yml) pins tested source `4877dffdd35a74b8cd8e4d88095395996c727bc8`. Complete the checklist from the user's session authorization and actual results before posting.

---

# Weft

Weft turns the BUSY Bar wheel into a small pixel loom. Weave and unwind a finite ribbon, choose the next thread, and recolour the same composition with Kilim, After Hours or Sea Glass. Automatic weaving pauses at the edge, and one saved piece survives relaunch with animation paused.

This first release belongs in **Art**. It works offline, uses the default 128 KiB heap and needs no account or external service. The rear display provides palette, thread, progress and control feedback.

The source, license, lockfile, original icons and real native screenshots are in [Studio-149/Weft](https://github.com/Studio-149/Weft). The submission manifest pins the exact tested source commit. The [validation record](https://github.com/Studio-149/Weft/blob/main/docs/VALIDATION.md) distinguishes official-emulator evidence from physical-device review.

# Verification

- 21 focused tests, TypeScript checking and direct official build passed.
- 37 native checks passed on the official emulator with stock firmware 1.5.1 / API 27.16.0, including exact wheel history, both boundaries, auto-stop/resume, palette preservation, persistence and malformed-save recovery.
- Local catalog preflight: 54 passes, zero failures and zero warnings.
- Fresh [GitHub CI passed](https://github.com/Studio-149/Weft/actions/runs/47232690676).
- Physical-device colour and wheel feel have not been tested.

# Author checklist

- [ ] I've read the [terms for authors](https://github.com/busy-app/busy-apps-catalog/blob/main/TERMS.md) and my app follows them
- [ ] I'm the author of the app or have write access to its repository
- [ ] The app builds with `busy-cli build`, and its lock file is committed
- [ ] The manifest follows the Catalog manifest format
- [ ] I've tested the app on a BUSY Bar running the latest release firmware or using the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] All screenshots were captured from a BUSY Bar or the official [BUSY Bar Emulator](https://github.com/busy-app/busybar-emulator)
- [ ] (optional) My app takes part in the BUSY JS Apps Contest, and I accept the [contest rules](https://go.busy.app/terms-of-js-apps-contest)

# AI usage

**Fully AI-generated:** AI generated the implementation, tests, documentation and original pixel artwork under Studio 149's direction. The code maintains a bounded 72-column composition, renders interlaced threads on the front display, shows controls and state on the rear, handles wheel/button input, schedules gentle automatic weaving and validates/persists one local composition. The generated concept board is separate design exploration; it is not packaged with the app or used as a catalog screenshot. Screenshots come from the official emulator and correspond to the tested source candidate.
