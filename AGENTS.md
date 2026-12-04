# Weft

Weft is Studio 149's native BUSY Bar pixel loom. Preserve the name **Weft**, repository `Studio-149/Weft`, and app ID `dev.studio149.weft`. Read the [validation record](docs/VALIDATION.md) and [catalog submission](docs/SUBMISSION.md) before changing the four-pattern app. Preserve compatibility with the twelve local drawing slots.

Read [README.md](README.md), [APP-BRIEF.md](docs/APP-BRIEF.md), [DEVELOPMENT.md](docs/DEVELOPMENT.md), and the [next task](docs/FIRST-TASK.md).

## Current upstream guidance

At the start of each BUSY task, fetch **https://go.busy.app/agents** and follow its current applicable path. Keep that short URL as the canonical entry point so upstream can change its routing. [REFERENCES.md](docs/REFERENCES.md) links the supporting official sources; it is not a frozen replacement for current guidance.

Use stock firmware and supported app APIs. Keep emulator sources and protections intact. Record the firmware, emulator and dependency versions actually tested. A build, a concept image, an emulator session and a physical-device session are different evidence; describe each accurately.

## Product scope

- Keep the four patterns and three curated palettes. Each combination has its own locally saved drawing.
- The palette menu selects the whole palette. OK inside the loom selects the next thread colour. Keep those actions distinct and make their context visible.
- Bound the canvas/history at 72 columns. Clockwise adds columns; counterclockwise removes newest columns. Clamp at both ends. Auto-weave pauses at the full edge; it must not silently erase the piece.
- Pick a palette, then a pattern. Changing either opens a different drawing. The active thread colour affects only new columns. Preserve the actual column history and existing storage keys.
- Back from the loom pauses and opens drawing options. Back again returns to the palettes, then exits. Long Back remains the firmware's exit gesture.
- Read the brief before adding new modes, galleries, network features or additional drawing slots. Preserve the public app's independence from the private Lab.

## Runtime and rendering

- Node runs development tools. The app runs in embedded JerryScript; do not assume Node, DOM, `process`, `Buffer`, `TextEncoder`, `TextDecoder` or browser-only APIs exist there.
- Keep `main` synchronous and start the app explicitly. The entry module must not export values. Handle asynchronous failures and clean up listeners/timers on exit.
- Use one input listener. Ordinary buttons use `short`; encoder events carry direction and delta. Do not copy Lights Out's reaction-specific `press`/`release` policy into Weft.
- Keep at most one draw request in flight. Coalesce pending changes and render the newest state. Ignore stale completion work after exit.
- The front is 72×16 RGB. The rear is 160×80 grayscale; reserve its rightmost 12-pixel status area. Rear content should add useful palette, progress or control information.
- Use stable element IDs and stable types for each ID. Keep a background drawn during transitions so the firmware does not expose a blank/loading frame.
- Start with the default 128 KiB heap, bounded arrays and compact drawing data. Avoid an element per pixel. Measure drawing cost before increasing automatic cadence.
- Automatic weaving should be deliberate and non-overlapping. Avoid accumulating overdue animation steps after a stall.
- Save compact, versioned state after a quiet interval, every four seconds during active Auto, and on deliberate pause/menu/exit. Avoid per-frame writes. Validate stored values and recover safely from malformed data.
- Preserve the failed-save protection: keep the only unsaved copy open after a failed Back retry, with visible feedback. Firmware long Back remains a deliberate forced exit. After a read failure, palette browsing must not overwrite an unread composition; only the explicitly labelled New weave action starts a replacement.
- Weft needs no external data, accounts, telemetry, runtime secrets, shared-volume changes or brightness changes.

## Build and verification

Use the Node version and exact dependency pins committed here. Restore the single supported lockfile with `npm ci`. The official direct `busy-cli build` must work without the private Lab, a running emulator or a prebuild asset-generation hook.

The app targets stock firmware 1.5.1 and declares minimum API 27.16.0. Preserve that floor until earlier-firmware behavior is deliberately verified. Use the app's recorded emulator pin in its development instructions; do not silently change the private Lab's separate baseline.

Run the focused tests, typecheck and build. Exercise the app in the official emulator with its documented setup. Check manual inputs, limits, auto-pause, palette/thread distinctions, persistence and clean exit. Capture native front/rear PNGs and inspect the logs. Tests should address real state and persistence risks rather than duplicate trivial implementation details.

Update [VALIDATION.md](docs/VALIDATION.md) with observed results and unresolved physical checks. Never use the generated design board as testing evidence or a catalog screenshot. Keep dependencies, emulator state, secrets and build outputs out of version control; commit only selected evidence and intended assets.

## Related projects and publication

[Lights Out](https://github.com/Studio-149/Lights-Out) is a useful sibling reference for build and input hygiene, not a runtime dependency. The [private Lab](https://github.com/Studio-149/BUSY-Bar-Lab) supplies optional planning context. Do not alter either project's app ID, saved state or toolchain as a side effect of Weft work.

For publication, reread the current catalog terms and Contribution Guide through [SUBMISSION.md](docs/SUBMISSION.md). Follow the user's session authorization for external actions and declarations. Repository preparation does not establish catalog approval or a competition entry.
