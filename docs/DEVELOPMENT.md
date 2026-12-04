# Developing Weft

Weft builds independently from this public repository. Node runs the tools; the compiled JavaScript runs in BUSY Bar's embedded runtime. No private Studio 149 repository, service, account or API key is required.

Start each BUSY development task at the current official entry point, **<https://go.busy.app/agents>**. Follow its current guidance alongside this repository's `AGENTS.md`. The live guidance and the reproducible emulator pin have different purposes: updating one does not silently replace the other.

## First run

Use Node **24**, npm and Git. From this repository's root:

```bash
# If nvm is installed:
nvm install
nvm use

bash scripts/dev-setup.sh
npm test
npm run smoke
```

Setup restores the committed `package-lock.json` with `npm ci --ignore-scripts`. It also fetches the exact official emulator revision in `scripts/versions.json` into an external cache. The firmware WASM is committed in that upstream checkout, so this headless workflow does not build firmware, install Electron or run a desktop installer.

The smoke check typechecks the source, builds `dist/dev.studio149.weft.tgz`, starts its own temporary emulator, installs and runs that package, exercises the controls and saves native screenshots. It stops only the server it started and removes only its own temporary emulator state. Read `.busy-artifacts/report.json` and inspect the enlarged PNGs before treating the run as successful.

## Toolchain

| Component | Pin |
| --- | --- |
| Node | Major 24, selected by `.nvmrc` |
| BUSY CLI | `0.6.0` |
| BUSY library | `0.21.1` |
| TypeScript | `6.0.3` |
| Vite | `8.1.6` |
| Official emulator | `v0.1.0-beta.8` |
| Emulator commit | `dc97750700d5a8921d7b34a598b786bbd9381139` |
| Firmware | `1.5.1` |
| Firmware API / minimum app API | `27.16.0` |

The exact app dependencies live in `package.json` and `package-lock.json`; the setup and smoke checks use `scripts/versions.json`. The app and the CLI resolve the same patched Vite version via the npm override. Change the related pins together and verify the resulting package in the emulator. This repository's emulator baseline is independent of the private Lab and Lights Out; preparing Weft does not upgrade either existing project.

TypeScript is a source language here. The BUSY build produces the JavaScript app archive installed by the firmware. Node, npm, Vite and the emulator are development tools and are not shipped inside the app.

## Catalog preparation

From a clean checkout, run `npm run build` and then `npm run catalog:prepare` with the pinned emulator. The second command prepares the official submission bundle, adds the four control descriptions from `docs/catalog-controls.json`, and writes the PR template to `submission/PR-DESCRIPTION.md`. Only the generated app manifest belongs in the existing catalog PR.

## Catalog captures

Run `WEFT_CAPTURE_CATALOG=1 npm run smoke` to capture complete Patchwork,
Herringbone, Diamond Rug and Original designs through the actual wheel and button
paths. Only native `*-front.png` and `*-back.png` files are eligible;
the generated `@8x` views are only for inspection. Select the catalog images
in `screenshots/` and verify their provenance in the smoke report.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run setup` | Restore locked npm tools and verify/fetch the pinned emulator |
| `npm test` | Exercise the weave model and focused app tests |
| `npm run typecheck` | Check TypeScript without emitting application files |
| `npm run build` | Create the installable app archive |
| `npm run smoke` | Typecheck, build and run the complete native interaction check |
| `npm run emulator` | Start a persistent local development emulator |

`npm run smoke` checks these visible behaviors in a fresh emulator state:

1. The app launches cleanly into its palette menu. Both wheel directions change and restore the menu selection.
2. OK opens the pattern picker; Back cancels without writing, and OK or Start opens the selected loom. Twelve clockwise detents persist exactly twelve columns. After OK changes the thread, eight more detents persist twenty columns with the correct thread sequence; three counterclockwise detents leave exactly seventeen. The check reads Weft's saved composition through the ordinary device storage API, as well as comparing native frames.
3. Start enables automatic weaving, and a second Start leaves the frame stable for longer than an automatic tick.
4. Back opens drawing options, then returns to the palette picker. Back from there exits cleanly.
5. Launching again and opening the loom restores the same saved canvas and thread. Automatic weaving remains paused; Back still exits cleanly.
6. A manual wheel movement takes control from automatic weaving. The paused composition stays stable, and the third thread adds columns without recolouring previous choices.
7. Consecutive wheel detents create exactly 71 columns with their expected thread history. Automatic weaving adds the last column, pauses at 72 and leaves both screens stable. Further clockwise input and Start preserve the full piece.
8. Reversing from full removes one column; automatic weaving can fill that space and pause again. After Hours and Sea Glass start separate drawings; returning to Kilim restores the first drawing.
9. Unwinding beyond the full canvas clamps at zero. Further reverse turns keep the empty canvas unchanged.
10. After a clean exit, the check replaces only Weft's saved composition string in its **own disposable emulator state** with malformed data through the ordinary device storage API. Relaunch must recover to the original empty loom, accept a new column, save valid data and exit cleanly. No real device, persistent development session or desktop emulator approval state is involved.

The native scenario also checks the four actual preview frames, forward/reverse pattern selection, blank new patterns, exact restore after relaunch, and each pattern’s isolated save.

The check also verifies the firmware API version, installed tool versions, native frame sizes and each captured PNG with the pinned emulator's catalog PNG checker. It inspects the official app lifecycle/error log. Wheel detents are separated by 120 ms, matching the interval in the official emulator's recorded quick-wheel test; this smoke does not measure maximum physical input speed. This is native runtime evidence, not a physical-device test or a promise of catalog acceptance.

Paused screenshots wait for the idle save and its visible acknowledgement before capture. The comparisons deliberately expect a static paused canvas and status display. The single automatic-weaving screenshot is captured while it runs; catalog choices come from settled paused states. If a later, deliberate design change adds animation, update the corresponding check to validate that behavior explicitly.

## Local files and external cache

The default emulator checkout is `$HOME/.cache/studio149-weft/emulator`. Persistent development state lives under `$HOME/.cache/studio149-weft/state`. Smoke runs use their own temporary state, so they do not erase or depend on a manual development session.

Optional environment variables:

| Variable | Use |
| --- | --- |
| `WEFT_TOOLS_DIR` | Choose an external cache/state directory; default `$HOME/.cache/studio149-weft` |
| `WEFT_EMULATOR_DIR` | Reuse an existing clean official checkout at the exact pinned revision |
| `WEFT_PORT` | Device port for `serve`; default `24681`, or `0` for an available port |

Keep the cache and emulator outside the app repository. Export overrides in the shell that will run both setup and smoke:

```bash
export WEFT_EMULATOR_DIR=/absolute/path/to/busybar-emulator
bash scripts/dev-setup.sh
npm run smoke
```

Setup verifies an existing checkout rather than resetting it. If its revision or tracked files differ, choose a new `WEFT_TOOLS_DIR` or point `WEFT_EMULATOR_DIR` at the correct checkout. No emulator dependency installation is needed for this headless server.

Build output, npm dependencies and `.busy-artifacts/` are ignored by Git. A smoke run writes:

- `report.json`: versions, package hash, individual check results, exact saved compositions and screenshot metadata.
- `logs.json` and `commands.log`: the emulator app log and tool output.
- Numbered front/rear PNG pairs for the menu, empty loom, thread choices, undo, automatic weaving, pause, restored state, manual takeover, full canvases in all three palettes, empty boundary and malformed-save recovery.
- Matching `@8x.png` images for human review.

The native PNGs are **72 × 16** for the front display and **160 × 80** for the rear. Enlarged previews are for inspection. Select and review final native screenshots separately when preparing a catalog submission; the smoke checker uses the rules bundled in its pinned emulator and does not replace a fresh check of the live catalog guidance.

The drawing screenshots are built by actual wheel and button input, and the pattern previews come from the running app. They are not injected compositions or generated mockups. The malformed-state fixture is used only after those captures, to verify recovery.

## Interactive local development

In one terminal:

```bash
npm run emulator
```

Keep that process running. In another terminal, from the app root:

```bash
npm run build
npx --no-install busy-cli app install --addr 127.0.0.1:24681
npx --no-install busy-cli app run --addr 127.0.0.1:24681
```

Use the address printed by the server if you changed `WEFT_PORT`. The device view is available at the printed loopback address plus `/emulator` on the same machine. Ctrl+C stops this server; its development state remains in the external cache.

In a cloud environment, `127.0.0.1` identifies that environment, not the user's computer. Native screenshot capture is the portable review path. Do not rely on a setup-phase background process surviving into a later task, and do not weaken Host, Origin, project-trust or management-key protections to make a preview work. The helper uses the official programmatic server and ordinary device APIs; it does not fabricate desktop application state or approval records.

## Codex Cloud handoff

These are repository-side setup instructions. They do not prove that a new Codex Cloud environment has been created, associated with this repository, tested in a fresh task or published.

When configuring an environment for `Studio-149/Weft`, make this repository available through the existing GitHub connection, select Node 24, and run setup with the repository as the working directory. Setup needs access to npm's registry and the public official emulator repository. No production secrets are needed.

Use this **Install script** command with the Weft checkout as its working directory:

```bash
bash scripts/dev-setup.sh
```

Then verify inside the actual task environment:

```bash
npm test
npm run smoke
```

If the environment provides a separate persistent tools directory, set `WEFT_TOOLS_DIR` consistently for setup and task execution. A fresh task must still be able to read the pinned checkout and app dependencies. Do not assume a process from setup is still running; the smoke command starts its own server.

For a **Start skill**, select Node 24, enter the Weft checkout and run `npm test` and `npm run smoke`. Start `npm run emulator` only for an interactive session. After the actual environment has passed these checks, publish its configuration through the controls present in the account. See the [official Cloud environment guide](https://learn.chatgpt.com/docs/environments/cloud-environments).

GitHub Actions runs the same setup, model tests and native smoke check on pushes to `main` and pull requests. It keeps the report, logs and screenshots as the `weft-native-smoke` artifact for seven days, including partial evidence from a failed run. The workflow pins its GitHub actions by commit and requests read-only repository permissions. A local pass and a GitHub Actions pass are separate observations; check the actual remote run after pushing.

## Official references

- [Current BUSY agent guidance](https://go.busy.app/agents) — canonical starting point.
- [JavaScript app development](https://docs.busy.app/bar/dev/js-apps) and [build guide](https://docs.busy.app/bar/dev/js-apps/build).
- [Pinned official server API](https://github.com/busy-app/busybar-emulator/blob/dc97750700d5a8921d7b34a598b786bbd9381139/packages/server/server.mjs) — `startServer`, device address and shutdown lifecycle.
- [Official source-build guide at the pin](https://github.com/busy-app/busybar-emulator/blob/dc97750700d5a8921d7b34a598b786bbd9381139/public-docs/build-from-source.md) — committed firmware artifacts and the distinction from a desktop build.
- [Pinned firmware build information](https://github.com/busy-app/busybar-emulator/blob/dc97750700d5a8921d7b34a598b786bbd9381139/packages/engine/build/1.5.1/build-info.json) and [capture documentation](https://github.com/busy-app/busybar-emulator/blob/dc97750700d5a8921d7b34a598b786bbd9381139/packages/server/capture/README.md).
- [Official recorded input test](https://github.com/busy-app/busybar-emulator/blob/dc97750700d5a8921d7b34a598b786bbd9381139/test/bar-session/groups/emu-349.mjs) and [app-storage test](https://github.com/busy-app/busybar-emulator/blob/dc97750700d5a8921d7b34a598b786bbd9381139/test/app-storage.mjs) — separated wheel events and reading app persistence through the device API.
