# First-release follow-up

The four-pattern Weft 1.0.2 entry was published on 7 December 2026 in [catalog PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326). Keep the published pin unchanged; new runtime releases require a separate decision and a newer version. Inspect the current [validation record](VALIDATION.md) before making changes. Preserve completed functionality and the app's public identity.

## Ready-to-use prompt

```text
Continue Weft in Studio-149/Weft. Read AGENTS.md, README.md, docs/APP-BRIEF.md,
docs/DEVELOPMENT.md, docs/VALIDATION.md and docs/SUBMISSION.md. Fetch
https://go.busy.app/agents and follow its current applicable guidance.

Inspect the current source, exact version and latest CI result. Preserve Weft,
dev.studio149.weft, its 72-column composition format, three palettes, four patterns and twelve drawing slots.
The existing release work includes the woven renderer, named thread feedback,
manual and automatic weaving, undo, local persistence and native acceptance
checks. Do not recreate the scaffold or restart completed work.

Use the validation record to choose a concrete remaining issue. For physical
review, install the tested package on the intended stock BUSY Bar, record its
firmware and check the weave at normal viewing distance. Test one-detent control,
reverse movement, selected-thread clarity, all palettes, auto-pause and Back.
Report colour and wheel feel separately from emulator results.

If fixing a defect or responding to catalog feedback, preserve the current
composition's compatibility, one in-flight draw, bounded state and infrequent
storage writes. Run only the checks needed for the change and required CI gates.
Update the validation and changelog with observed evidence.

Before submission or an update, read the live catalog guidance and the current
submission record. Use real native screenshots and a tested public source SHA.
Follow the user's current session authorization for external actions. Continue an
existing published app identity with a new, higher version when authorized; never
rewrite the published source or reopen the merged first-release PR.
```

## Physical review

The most useful question is: **does one turn visibly create something you want to keep making?** Check that the weave reads as interlaced threads at normal viewing distance, reversing feels natural, and the next thread is recognizable. Compare all three palettes on the actual LEDs. The emulator verifies native behavior; the physical Bar establishes the feel and colour judgment.

A physical check is product feedback. The catalog also accepts testing in the official emulator; do not describe an unperformed hardware test as complete.
