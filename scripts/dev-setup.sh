#!/usr/bin/env bash
# Restore Weft's locked dependencies and an independent, pinned headless emulator.
set -euo pipefail

WEFT_SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
WEFT_APP_DIR="$(CDPATH= cd -- "$WEFT_SCRIPT_DIR/.." && pwd)"
WEFT_PINS="$WEFT_SCRIPT_DIR/versions.json"

for WEFT_COMMAND in node npm git; do
  if ! command -v "$WEFT_COMMAND" >/dev/null; then
    printf 'Missing %s. Install Node 24, npm and Git before running setup.\n' "$WEFT_COMMAND" >&2
    exit 1
  fi
done
node -e 'if (Number(process.versions.node.split(".")[0]) !== 24) throw new Error("Use Node 24 (see .nvmrc), then rerun setup.")'

WEFT_EMULATOR_REPOSITORY="$(node -p 'require(process.argv[1]).emulatorRepository' "$WEFT_PINS")"
WEFT_EMULATOR_REVISION="$(node -p 'require(process.argv[1]).emulatorRevision' "$WEFT_PINS")"
WEFT_FIRMWARE="$(node -p 'require(process.argv[1]).firmware' "$WEFT_PINS")"
WEFT_TOOLS_DIR="${WEFT_TOOLS_DIR:-${HOME}/.cache/studio149-weft}"
WEFT_EMULATOR_DIR="${WEFT_EMULATOR_DIR:-$WEFT_TOOLS_DIR/emulator}"
WEFT_TOOLS_DIR="$(node -p 'require("node:path").resolve(process.argv[1])' "$WEFT_TOOLS_DIR")"
WEFT_EMULATOR_DIR="$(node -p 'require("node:path").resolve(process.argv[1])' "$WEFT_EMULATOR_DIR")"

for WEFT_EXTERNAL_DIR in "$WEFT_TOOLS_DIR" "$WEFT_EMULATOR_DIR"; do
  case "$WEFT_EXTERNAL_DIR/" in
    "$WEFT_APP_DIR/"*)
      printf 'Keep the emulator and its state outside the app repository: %s\n' "$WEFT_EXTERNAL_DIR" >&2
      exit 1
      ;;
  esac
done
if [[ ! -f "$WEFT_APP_DIR/package-lock.json" ]]; then
  printf 'Missing package-lock.json. Restore the committed lockfile before setup.\n' >&2
  exit 1
fi

mkdir -p -- "$WEFT_TOOLS_DIR"
if [[ ! -e "$WEFT_EMULATOR_DIR" ]]; then
  WEFT_EMULATOR_PARENT="$(dirname -- "$WEFT_EMULATOR_DIR")"
  mkdir -p -- "$WEFT_EMULATOR_PARENT"
  WEFT_STAGING_DIR="$(mktemp -d "$WEFT_EMULATOR_PARENT/weft-emulator-install.XXXXXXXX")"
  trap 'if [[ -n "${WEFT_STAGING_DIR:-}" ]]; then rm -rf -- "$WEFT_STAGING_DIR"; fi' EXIT
  git init --quiet "$WEFT_STAGING_DIR"
  git -C "$WEFT_STAGING_DIR" remote add origin "$WEFT_EMULATOR_REPOSITORY"
  git -C "$WEFT_STAGING_DIR" fetch --quiet --depth 1 origin "$WEFT_EMULATOR_REVISION"
  git -C "$WEFT_STAGING_DIR" checkout --quiet --detach FETCH_HEAD
  mv -- "$WEFT_STAGING_DIR" "$WEFT_EMULATOR_DIR"
  WEFT_STAGING_DIR=""
fi

WEFT_ACTUAL_REVISION="$(git -C "$WEFT_EMULATOR_DIR" rev-parse HEAD)"
if [[ "$WEFT_ACTUAL_REVISION" != "$WEFT_EMULATOR_REVISION" ]]; then
  printf 'Expected emulator %s; found %s. Choose a fresh WEFT_TOOLS_DIR or the correct WEFT_EMULATOR_DIR.\n' "$WEFT_EMULATOR_REVISION" "$WEFT_ACTUAL_REVISION" >&2
  exit 1
fi
if ! git -C "$WEFT_EMULATOR_DIR" diff --quiet HEAD --; then
  printf 'The emulator has tracked local changes. Use a clean checkout at the pinned revision.\n' >&2
  exit 1
fi
test -s "$WEFT_EMULATOR_DIR/packages/engine/build/$WEFT_FIRMWARE/runtime.wasm"
test -s "$WEFT_EMULATOR_DIR/packages/engine/build/$WEFT_FIRMWARE/screen.wasm"

# The official checkout includes its firmware WASM. The headless server needs no
# separate npm installation, Electron desktop application, account or API keys.
npm --prefix "$WEFT_APP_DIR" ci --ignore-scripts --no-audit --no-fund
printf 'Ready: Node %s; emulator %s; firmware %s\n' "$(node --version)" "$WEFT_EMULATOR_REVISION" "$WEFT_FIRMWARE"
printf 'Emulator: %s\nNext: npm test && npm run smoke\n' "$WEFT_EMULATOR_DIR"
