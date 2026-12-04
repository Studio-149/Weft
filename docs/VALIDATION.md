# Weft 1.0.1 release candidate

Verified **4 December 2026 (Europe/Berlin)**. Machine-readable evidence timestamps use UTC.

The first release implements the woven renderer, named threads, clear progress and controls, bounded input/animation, compatible local persistence and visible storage-error recovery. It is tested in the official emulator. Physical colour and wheel feel remain product feedback; no physical-device session or catalog publication is claimed.

## Results

| Check | Observed result |
| --- | --- |
| Focused tests | **24 passed** across the composition, renderer, draw acknowledgements, save failures and lifecycle |
| TypeScript | Passed |
| Direct official build | Passed; installable archive **11,212 bytes** |
| Native emulator acceptance | **40 passed**, including both bounds, auto-stop/resume, palette preservation and malformed-save recovery |
| Native screenshots | **18 front/rear pairs** passed the pinned emulator PNG checker |
| App lifecycle | Four clean `finished` exits; zero errors or crashes |
| Peak heap | **80.7, 81.5, 79.6 and 79.5 KiB**, within the default **128 KiB** |
| Local catalog preflight | [54 passed, zero failures, zero warnings](catalog-preflight.json). Five checks need upstream context. |
| Physical Bar | Not tested in this release preparation |

[Native report](emulator/report.json) · [Runtime log](emulator/logs.json) · [Tested public source](https://github.com/Studio-149/Weft/commit/e523ac1c6944d98fe3219b881f2dd4526ed062d0) · [Release CI](https://github.com/Studio-149/Weft/actions/runs/47406185586). The local emulator's catalog snapshot dates from 12 November. The Weft manifest and rebuilt package were also checked with the catalog's 4 December tools.

The archive installed in this recorded emulator run had SHA-256 is `9d5a5bcc78356dc02e5eb3d7637354cd4f18ea25a1b565ab0131c0c15fff63ee`. Generated build output is excluded from Git. The candidate's public source pin and prepared manifest belong in [SUBMISSION.md](SUBMISSION.md).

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
| Damaged firmware storage file | Firmware recreated an empty data store on launch before any button press |
| Exit | All four sessions finished cleanly |

The malformed fixture was written only after the screenshot compositions had been created and captured. It changed only Weft's local-save file in the disposable test emulator, while the app was stopped. No real device, desktop trust records, emulator protection or firmware source was modified.

The first fresh launch's missing-local-storage-file informational message is normal; the official log parser classifies it accordingly.

## Package and catalog assets

The official builder bundles the BUSY SDK and openapi-fetch. The packaged `resources/THIRD-PARTY-NOTICES.txt` contains the MIT terms and credits Studio 149, the BUSY starter, Flipper FZCO and Drew Powers. The current catalog packaging code retained that resource byte-for-byte, validated the JavaScript imports, accepted both original launcher icons and processed all five selected native screenshots. All four control descriptions passed the 4 December catalog manifest checks.

## Storage and drawing failure tests

Deterministic tests exercise actual runtime-controller and presentation code with controlled I/O failures. They establish that:

- Rapid input coalesces behind one draw and cannot mutate an already-sent snapshot.
- The presenter sends only changed elements and caches only acknowledged updates; a failed update is safe to resend.
- Automatic weaving waits for slow painting rather than adding hidden overdue columns.
- Quiet input coalesces flash writes, and automatic weaving saves on a deliberate pause.
- Failed saves keep the composition in memory, show UNSAVED and wait for deliberate retry. Repeated failed Back retries keep the menu open; a successful retry saves and exits.
- When the injected read function throws, the app shows LOAD FAILED and suppresses writes while browsing. New weave starts a replacement. The stock firmware can recreate its own damaged file and return an empty value. In that case Weft opens an empty loom.
- A failed idle draw retries at one-second intervals. A lost acknowledgement invalidates the display cache so an immediate undo restores the correct device frame. Automatic weaving waits through recovery, and exit cancels the pending retry.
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

The native 72×16 front files selected for the catalog are [Kilim](../screenshots/front-1.png), [After Hours](../screenshots/front-2.png) and [Sea Glass](../screenshots/front-3.png). Rear images are [loom status](../screenshots/back-1.png) and [palette menu](../screenshots/back-2.png), both 160×80. Enlarged previews are for inspection. None is the generated concept board.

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

The [0.1.0 baseline record](https://github.com/Studio-149/Weft/blob/f646fa8d61e4e68e8195db2a87558ba3a50b7bdc/docs/VALIDATION.md) preserves the earlier six model tests, 21 native checks and coarse checker renderer. Version 1.0.1 retains that composition format and controls.

Remaining product feedback is a physical review of colour, legibility at normal viewing distance, wheel feel and the 500 ms automatic cadence. The official emulator establishes the functional evidence above; it does not measure those physical qualities. Follow [FIRST-TASK.md](FIRST-TASK.md) for a focused continuation and [SUBMISSION.md](SUBMISSION.md) for the actual catalog-entry state.
