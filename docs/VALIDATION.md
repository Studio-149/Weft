# Weft 0.1.0 development baseline

Verified **4 December 2026 (Europe/Berlin)**. The machine-readable timestamps use UTC.

**Ready for continued implementation.** This is a working native interaction probe with reproducible tools. Its weave is deliberately coarse; visual refinement, physical feel and publication preparation remain the next task. It has not been submitted to the catalog or competition.

## Observed results

| Check | Result |
| --- | --- |
| Clean dependency restore | `npm ci --ignore-scripts --no-audit --no-fund` restored 28 packages from the lockfile |
| Model tests | 6 passed: canvas boundaries, real undo history, thread/palette distinction, saved-state round trip, corrupt saves and bounded native XPM grids |
| TypeScript | `npm run typecheck` passed |
| Official package build | Direct `busy-cli build` passed; `dist/dev.studio149.weft.tgz` is 9,394 bytes |
| Native emulator smoke | 21 checks passed; see the [report](emulator/report.json) |
| Native captures | Nine 72×16 front / 160×80 rear PNG pairs passed the pinned emulator's PNG checker |
| Lifecycle | Both runs exited as `finished`; no app error or crash was reported |
| Heap | Recorded peaks 71.2 and 71.5 KiB out of the default 128 KiB in the two runs |
| Physical Bar | Not tested in this baseline |
| Saved Cloud environment | Repository setup is ready; this work did not configure or publish an account environment |

The tested archive's SHA-256 is `68d6380395051e8a472c5fb014dcb09b5f4da4eeabd9e8fd4d3d3c165e71da73`. Build outputs are regenerated and excluded from Git.

## Actual interaction checked

The official headless emulator started with fresh temporary state, installed the built package and launched Weft into its palette menu. Both wheel directions changed and restored the menu selection. OK opened the loom.

The device's storage-read API confirmed the real saved composition, independently of screen comparisons:

| Input sequence | Stored result |
| --- | --- |
| 12 clockwise detents | 12 columns, all using thread 0 |
| OK, then 8 clockwise detents | 20 columns: 12 using thread 0, then 8 using thread 1 |
| 3 counterclockwise detents | 17 columns: 12 using thread 0, then 5 using thread 1 |
| Start, automatic weaving, Start again | 19 columns: the same piece plus 2 automatic columns using thread 1 |

The paused displays stayed unchanged beyond an automatic tick. Back returned to the menu; a second Back exited. Relaunch and OK restored exactly the paused front and rear frames, including the selected thread, with automatic weaving still paused. The second exit also completed normally. [Runtime log](emulator/logs.json)

The first launch's missing-local-storage-file informational message is expected for a fresh app. It was classified as normal by the official emulator log parser; the relaunch found the saved composition.

## Native visual evidence

The front and rear previews below are nearest-neighbour enlargements of actual native emulator frames, inspected during preparation. The front shows the coarse woven portion at the left and the remaining canvas to the right.

![Paused native front display, enlarged eight times](emulator/07-paused-front@8x.png)

![Paused native rear display, enlarged eight times](emulator/07-paused-back@8x.png)

Original pixels: [front](emulator/07-paused-front.png) · [rear](emulator/07-paused-back.png). Also recorded: [opening menu](emulator/01-menu-front.png), [empty loom](emulator/02-empty-loom-front.png), [two threads](emulator/04-second-thread-front.png), [undo](emulator/05-undo-front.png), and [restored composition](emulator/09-restored-front.png). All nine native pairs and their hashes are listed in the report.

The AI-generated [concept board](CONCEPT.md) is a separate design reference and is not included in this testing evidence.

## Reproducible environment

- Node `24.22.3` on Linux; the repository selects Node major 24.
- Official BUSY CLI `0.6.0`, busy-lib `0.21.1`, TypeScript `6.0.3`, Vite `8.1.4`.
- Official emulator `v0.1.0-beta.8`, exact commit `dc97750700d5a8921d7b34a598b786bbd9381139`.
- Stock emulated firmware `1.5.1`, reported API `27.16.0`; this is the app's chosen compatibility floor. Older firmware has not been verified.
- No emulator or firmware modifications, desktop trust records, credentials or external app services were needed.

Run the procedure in [DEVELOPMENT.md](DEVELOPMENT.md):

```bash
bash scripts/dev-setup.sh
npm test
npm run smoke
```

The local run reused an existing clean official checkout at the exact pin. GitHub Actions uses the same procedure with a fresh clone and uploads its own verification artifacts. A remote CI result is a separate observation; see the repository's [Actions page](https://github.com/Studio-149/Weft/actions).

## Remaining first-release work

- Refine the coarse checker interlacing into the intended woven appearance, test all three palettes at normal viewing distance, and make the next thread more immediately recognizable.
- Check the physical wheel, colours and automatic cadence on the intended Bar. Verify a native full-canvas auto-stop and fast wheel input; the pure model tests already exercise both hard boundaries.
- Saving failures currently keep the piece in memory and log one diagnostic. Decide whether an unobtrusive visible unsaved-state indication is needed for release.
- Choose final listing text and native catalog screenshots, then select and preflight a tested public commit. An early local catalog check passed 43 checks but reported missing listing metadata, selected catalog screenshots and local Git origin context before this checkout was initialized. Its generated empty `catalog.json` was discarded. This was not a passing submission preflight.

The app's [next task](FIRST-TASK.md) starts from this baseline and focuses on those concrete gaps.
