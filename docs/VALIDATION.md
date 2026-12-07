# Weft validation

## Publication evidence — 7 December 2026

The published four-pattern 1.0.2 release is the same [verified source](https://github.com/Studio-149/Weft/commit/893ae1fb7d94750142ea8dd498eb2f64306a782b) exercised by the 44 focused and 83 native checks below. [PR #326](https://github.com/busy-app/busy-apps-catalog/pull/326) merged at 13:47:30 UTC; the [publication receipt](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7484051474) confirms publication at 13:48:26 UTC. All 62 hosted technical checks passed. The [public Threads demo](https://www.threads.com/@btutal/post/DgpoSHwiD9x) is recorded in [the entrant's PR comment](https://github.com/busy-app/busy-apps-catalog/pull/326#issuecomment-7484965523). These are publication and demo references, not additional physical-device or runtime test results. Earlier validation observations below are retained as dated history.

## Four-pattern integration on main

On 4 December 2026, 44 focused tests, typechecking, and all 83 official
emulator checks passed with the pinned Node 24 toolchain and stock firmware
1.5.1 / API 27.16.0. This run combined the four-pattern controls and twelve
save slots with idle-display retry, lost-acknowledgement recovery and the
damaged-storage test from the earlier submission.

All four front and three rear catalog screenshots match the fresh native
captures pixel for pixel. The installed archive includes both launcher icons,
all eight sound cues, the drawing-sound setting and the complete third-party
notices. Its tested SHA-256 was `73c925cf247e06d7e53f3f52a72df1c05e279a98c93f688a1ce2e83a21bc2369`.
The local catalog preflight passed 54 checks with zero failures and warnings.

## 1.0.2: Four-pattern catalog build

- Node 24, 41 focused tests, TypeScript checking, and 80 native checks passed on official emulator firmware 1.5.1 / API 27.16.0.
- The smoke suite used the app controls to fill all four 72-column drawings, verified their exact saved compositions, and validated the original native PNGs.
- [Patchwork](../screenshots/front-1.png), [Diamond Rug](../screenshots/front-2.png), [Herringbone](../screenshots/front-3.png), and [Original](../screenshots/front-4.png) show the four patterns. The rear captures show [drawing status](../screenshots/back-1.png), [pattern selection](../screenshots/back-2.png), and [the Original’s controls](../screenshots/back-3.png).
- The package SHA-256 from the native test run was `3a56418e430bff0bc96aa51d34b5b3fdde05f8fb91de7ab0b6ea416bd28f56ff`. No physical install or catalog publication is claimed by this validation.

The [earlier 1.0.1 release record](https://github.com/Studio-149/Weft/blob/65ab5e5d98e03b690cd8c5bd25adde8789c40db5/docs/VALIDATION.md) preserves the one-pattern package, display-acknowledgement and damaged-storage checks.

## 0.9.1: Auto interruption recovery and catalog review

- Node 24, 41 focused tests, TypeScript checking, and the full official
  stock-firmware emulator suite passed. The report recorded 78
  checks (including three full-art capture checks) on firmware 1.5.1,
  API 27.16.0.
- While Auto was running, the emulator wrote a live checkpoint with 6
  stitches. Stopping through the firmware interface preserved that exact
  checkpoint; relaunch was paused and one reverse detent saved 5 stitches.
  Focused tests also cover the exact four-second cadence and retry after
  a failed checkpoint.
- Vite 8.1.6 is pinned directly and for the BUSY CLI. The full npm dependency
  audit found no known advisories. The capture build was 36455
  bytes compressed.
- Native catalog captures: [Patchwork](../screenshots/front-1.png),
  [Diamond Rug](../screenshots/front-2.png), [Herringbone](../screenshots/front-3.png),
  [drawing status](../screenshots/back-1.png), and
  [pattern picker](../screenshots/back-2.png). The three art images are full
  72-column drawings made through the real app controls on the emulator;
  none is enlarged, composited, or generated artwork.
- This review build has not been installed on the physical Bar. Native
  audio events do not establish physical speaker feel.


## 0.9.0 tactile motifs

Every detent still adds or removes one saved column. In the three denser
patterns, the shuttle tracks the weave and the unfinished motif is lower
contrast. The same completion rule controls the visible snap and the
replacement clack: 18 stitches for a rug diamond, 8 for a herringbone band,
9 for a patchwork repeat. Unwinding the last stitch can reopen a motif.
Original’s rendering and feedback are unchanged.

The 39 focused tests cover this shared rule and delayed drawing, undo and
Auto pause. Typecheck and the official build passed. On the exact installed
archive, ten dedicated native checks on stock firmware 1.5.1 verified the
visible lock and one 43 ms completion sound in Auto, then the restored
loose frame and one 18 ms undo sound in each new pattern. A regular
stitch has its own 24 ms dry cue. The full stock emulator suite also passed
69 checks, including the manual Herringbone lock, undo and following stitch.
Audio is optional and triggered only
after the corresponding draw is acknowledged. Physical storage and the
native sound setting were preserved on install; physical listening quality
is not an emulator measurement.

Native frames before and after the locking stitch:
[Diamond Rug](emulator/090-rug-loose.png) → [locked](emulator/090-rug-locked.png),
[Herringbone](emulator/090-herringbone-loose.png) → [locked](emulator/090-herringbone-locked.png),
[Patchwork](emulator/090-patchwork-loose.png) → [locked](emulator/090-patchwork-locked.png).

## 0.8.1 matching picker cards

The pattern picker now uses the palette card layout: a left label and four
indexed dots, plus a right swatch. On the exact installed archive, 36 focused
tests, typecheck, official build and native pattern checks passed. The native
captures verify legibility and that the second line does not overlap the dots:
[Original](emulator/081-picker-original.png), [Diamond Rug](emulator/081-picker-diamond-rug.png),
[Herringbone](emulator/081-picker-herringbone.png), and [Patchwork](emulator/081-picker-patchwork.png).
Opening a card still gives a full-screen drawing and uses the existing save
key. The physical installation preserved all drawing data and audio settings.

## 0.8.0 palette → pattern → drawing

The palette picker now opens a second wheel picker. The front previews the
whole design, the rear shows its name and position, and Back cancels without
writing a drawing. Herringbone is woven in opposed diagonal bands; Patchwork
uses offset rows of small, shaded tiles.

All twelve save slots are covered by 35 focused tests, including the legacy
Original and 0.7 Diamond Rug keys, blank new slots, repeat selection, and read
and write failure handling. The official stock 1.5.1 emulator passed 66 checks,
including both new patterns
starting blank, exact stitch counts, persistence on relaunch, forward and
reverse navigation, and restoration of the original drawing. No firmware or
catalog listing files changed.

Native 72×16 front previews: [Herringbone](emulator/25-herringbone-preview-front.png)
and [Patchwork](emulator/27-patchwork-preview-front.png). The
[native 160×80 rear picker](emulator/25-herringbone-preview-back.png)
shows the selected pattern. These are emulator captures, not catalog images
or physical colour acceptance.

## 0.7.0 separate Diamond Rug drawings

Diamond Rug uses all 16 rows and has its own blank canvas in each palette.
Original uses the previous save keys. Previewing a pattern does not select it
or write a drawing. The stock emulator opened a blank rug from an existing
Original, drew and saved the rug, exited, reopened the selected rug, and
switched back to the byte-equivalent Original drawing without changing the
rug save. The focused tests exercised slot isolation, corrupt-slot handling,
all three palettes, and cancellation.

## 0.6.0 Auto colour accent

Auto uses the renderer's crossing-ribbon colour calculation. At a colour
boundary it substitutes a higher 33 ms clack for the regular 27 ms clack,
keeping one sound per visible stitch. The native run matched the accent to
the saved columns and verified no additional audio after pausing. The
focused tests also checked resume across the next boundary. This does not
change manual sound, settings, or drawing storage.

## 0.5.0 tactile Auto feedback

Optional Auto sound plays a short 27 ms clack once its stitch is drawn, with
a different cue at the full edge. In the native smoke run each new Auto
column matched one observed audio event, with no additional events after
pausing. Focused tests cover muted Auto, slow draws, cancellation and the
last rendered stitch. The new sound has a sharper initial transient without
any global volume changes. A real-device listening check remains separate.

## 0.4.0 optional Auto rhythm

With Drawing sound enabled in the Bar's native Setup, Auto plays a soft 36 ms
tap once its first stitch is shown, then every four stitches. Slow display
updates slow the rhythm too; Auto does not catch up with hidden stitches.
Pausing cancels pending cues. The setting is still off by default, and the
three palette saves and their formats have not changed.

Node 24.21.0: 26 focused tests passed, including display acknowledgement
and pause cancellation. Stock 1.5.1 in the pinned BUSY emulator: 50 checks
passed, with two distinct 36 ms Auto events, then silence after pausing.
Typecheck and package build passed. Physical speaker volume and character
were not assessed. This is a 0.x playtest, not a catalog release.

## 0.3.0 palette separation

Three slots preserve their own strokes and next colour. An older single drawing
is read under its saved palette without rewriting the legacy key. New writes
are scoped to one slot. The picker offers colourful previews and resumes the
selected drawing. Start Fresh is scoped to the current palette and confirms
before clearing. Sound is exposed through native Setup and defaults off. No
catalog submission or release is implied by installing a playtest build.

Verified: 25 focused tests and 49 official native emulator checks passed.
A separate replacement rehearsal created a Sea Glass drawing in 1.1.0,
installed 0.3.0 over it, verified the legacy file remained unchanged, then
confirmed that the next edit wrote only the Sea Glass slot. The emulator
observed audio after enabling the native setting and silence during standard
Auto steps. The physical speaker still needs a listening check.

## 0.2.0 first-use update

The installed 1.0.0 playtest showed that a user could watch Auto without
understanding how to draw or where to start over. The new flow puts a cue on
the front at the moment it matters, separates recolouring from clearing, and
makes sound optional. It maintains the 1.0.0 storage key and format.

Tests cover cancelling and retrying a failed clear without losing the previous
drawing, preserving the palette on a successful clear, switching colours,
the empty canvas hint, opt-in and rate-limited sound, no per-step Auto audio,
and unchanged save/update boundaries. Native evidence is generated by
`npm run smoke` using the pinned BUSY Bar Emulator. The physical speaker's
character and the new UI on the real device remain to be verified.

## 1.0.0 release candidate

Verified **4 December 2026 (Europe/Berlin)**. Machine-readable evidence timestamps use UTC.

The first release implements the woven renderer, named threads, clear progress and controls, bounded input/animation, compatible local persistence and visible storage-error recovery. It is tested in the official emulator. The 1.0.0 package was installed and opened on a physical Bar. First-use feedback showed that the interaction and shared canvas across palettes were not clear. This was a usability observation, not physical colour or timing sign-off. No catalog publication is claimed.

## Results

| Check | Observed result |
| --- | --- |
| Focused tests | **21 passed** across the composition, renderer, draw acknowledgements, save failures and lifecycle |
| TypeScript | Passed |
| Direct official build | Passed; installable archive **10,336 bytes** |
| Native emulator acceptance | **37 passed**, including both bounds, auto-stop/resume, palette preservation and malformed-save recovery |
| Native screenshots | **18 front/rear pairs** passed the pinned emulator PNG checker |
| App lifecycle | Three clean `finished` exits; zero errors or crashes |
| Peak heap | **84.2, 84.9 and 82.6 KiB**, within the default **128 KiB** |
| Local catalog preflight | **54 passed, zero failures, zero warnings**; five applicable checks need catalog/PR context |
| Physical Bar | 1.0.0 installed and tried; usability feedback gathered, broader physical sign-off pending |

Evidence: [native report](emulator/report.json) · [runtime log](emulator/logs.json) · [passing release CI](https://github.com/Studio-149/Weft/actions/runs/47232690676). The tested public source is [`4877dff`](https://github.com/Studio-149/Weft/commit/4877dffdd35a74b8cd8e4d88095395996c727bc8); its post-push [local preflight](catalog-preflight.json) also passed. The local preflight used the pinned emulator's rules snapshot; the live catalog guidance was also reviewed. The catalog performs its own source build and moderation.

The final tested archive SHA-256 is `dcd7ca41da7f7d73f36e520a22179ecd94a223d81aa68d4b1454640b4e8ec90a`. Generated build output is excluded from Git. The candidate's public source pin and prepared manifest belong in [SUBMISSION.md](SUBMISSION.md).

## Native behavior exercised

The test installed the built package in a fresh disposable official emulator and created the composition through real device-input API events. It inspected the app's persisted data through the ordinary device storage API, independently of screen comparisons.

| Scenario | Verified result |
| --- | --- |
| 12 forward detents, thread change and 8 more | Exactly **12 → 20** columns with the expected per-column thread choices |
| Three reverse detents | Exactly **17** columns; only the newest choices removed |
| Automatic weaving, then pause | Grew to **19** in this run and remained visibly stable when paused |
| Exit and relaunch | Exact saved front/rear frame restored with animation paused |
| Manual takeover during auto | Wheel input paused automatic weaving and preserved actual history |
| Third thread and consecutive 120 ms detents | Full history remained correct up to **71** columns |
| Final automatic step | Reached **72**, paused and remained stable |
| Forward turns and Start at full | Preserved the completed composition |
| Reverse and automatic resume | **72 → 71 → 72**, then paused again |
| All three palettes | Recoloured the same composition without changing its stored thread indices |
| Full unwind and surplus reverse input | Clamped at **0** without further changes |
| Malformed composition value | Recovered to the initial empty loom, accepted a new column and saved a valid record |
| Exit | All three sessions finished cleanly |

The malformed fixture was written only after the screenshot compositions had been created and captured. It changed only Weft's local-save file in the disposable test emulator, while the app was stopped. No real device, desktop trust records, emulator protection or firmware source was modified.

The first fresh launch's missing-local-storage-file informational message is normal; the official log parser classifies it accordingly.

## Storage and drawing failure tests

Deterministic tests exercise actual runtime-controller and presentation code with controlled I/O failures. They establish that:

- Rapid input coalesces behind one draw and cannot mutate an already-sent snapshot.
- The presenter sends only changed elements and caches only acknowledged updates; a failed update is safe to resend.
- Automatic weaving waits for slow painting rather than adding hidden overdue columns.
- Quiet input coalesces flash writes, and automatic weaving saves on a deliberate pause.
- Failed saves keep the composition in memory, show UNSAVED and wait for deliberate retry. Repeated failed Back retries keep the menu open; a successful retry saves and exits.
- An unread saved composition survives palette browsing and ordinary exit. The explicitly labelled New weave action can start a replacement.
- Draw failures use bounded backoff. Exit clears timers/listeners and prevents stale completion callbacks from queuing new frames.
- Ordinary buttons act on `short`; manual wheel input pauses auto.

These are controlled unit-test failures, not claims that the physical Bar's flash or display transport was fault-injected. The native run separately checks the actual app lifecycle and malformed-data recovery.

## Actual native appearance

### Kilim

![Kilim: native front display enlarged eight times](emulator/13-full-kilim-front@8x.png)

### After Hours

![After Hours: native front display enlarged eight times](emulator/15-full-after-hours-front@8x.png)

### Sea Glass

![Sea Glass: native front display enlarged eight times](emulator/16-full-sea-glass-front@8x.png)

### Rear controls

![Full loom and controls on the native rear display, enlarged eight times](emulator/13-full-kilim-back@8x.png)

The historical one-pattern listing used native Kilim, After Hours and Sea Glass front captures, plus the loom status and palette menu on the rear. The current review build replaces those five listing files with the four-pattern selection documented above.

Visual review confirmed distinguishable palettes, clear over/under crossings, readable rear text and an intact rightmost system-icon margin. The original 8×8 colour and 11×11 monochrome loom icons remain appropriate and were retained.

## Reproduction

- Node **24.22.3** on Linux; the repository selects Node major 24.
- BUSY CLI **0.6.0**, busy-lib **0.21.1**, TypeScript **6.0.3**, Vite **8.1.4**.
- Official emulator **v0.1.0-beta.8**, commit `dc97750700d5a8921d7b34a598b786bbd9381139`.
- Stock emulated firmware **1.5.1**, API **27.16.0**. Earlier firmware remains unverified, so the declared compatibility floor is preserved.
- Default **128 KiB** app heap; no account or external service.

```bash
bash scripts/dev-setup.sh
npm test
npm run smoke
```

[DEVELOPMENT.md](DEVELOPMENT.md) explains the independent setup and the complete native scenario. GitHub Actions performs the same setup from a fresh checkout and retains its own report and screenshots. Repository configuration does not by itself create or republish a saved Codex Cloud account environment.

## History and remaining review

The [0.1.0 baseline record](https://github.com/Studio-149/Weft/blob/f646fa8d61e4e68e8195db2a87558ba3a50b7bdc/docs/VALIDATION.md) preserves the earlier six model tests, 21 native checks and coarse checker renderer. Version 1.0.0 retains that composition format and controls.

Remaining product feedback is a physical review of colour, legibility at normal viewing distance, wheel feel and the 500 ms automatic cadence. The official emulator establishes the functional evidence above; it does not measure those physical qualities. Follow [FIRST-TASK.md](FIRST-TASK.md) for a focused continuation and [SUBMISSION.md](SUBMISSION.md) for the actual catalog-entry state.
