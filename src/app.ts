import { WIDTH, crossingColourChanged, newComposition, nextThread, restoreComposition, turn, type Composition } from "./loom.ts";

export type Screen = "menu" | "options" | "confirm" | "loom";
export type SoundCue = "draw" | "colour" | "full" | "auto" | "auto-accent";
export type SaveStatus = "saved" | "pending" | "failed" | "unavailable";
export interface ViewState {
  composition: Composition;
  screen: Screen;
  picker?: number;
  restartSelected?: boolean;
  clearFailed?: boolean;
  automatic: boolean;
  saveStatus: SaveStatus;
}

/** Small bindings for real device I/O and deterministic failure/lifecycle tests. */
export interface WeftRuntime {
  read(): string | null;
  write(value: string): void;
  readPalette?(palette: number): string | null;
  selectPalette?(palette: number): void;
  draw(view: ViewState): Promise<void>;
  onInput(handler: (event: BusyInputEvent) => void): () => void;
  later(callback: () => void, milliseconds: number): number;
  cancel(timer: number): void;
  now(): number;
  report(message: string): void;
  readSound?(): boolean;
  play?(cue: SoundCue): Promise<unknown>;
}

const AUTO_MS = 500;
const SAVE_IDLE_MS = 1000;
const DRAW_BACKOFF_MS = 1000;

export function runWeft(runtime: WeftRuntime): void {
  let state = newComposition();
  let saveStatus: SaveStatus = "saved";
  let loadUnavailable = false;
  try { state = restoreComposition(runtime.read()); }
  catch {
    saveStatus = "unavailable";
    loadUnavailable = true;
    runtime.report("saved composition unavailable; starting empty.");
  }

  let screen: ViewState["screen"] = "menu";
  let picker = state.palette;
  let restartSelected = false;
  let soundEnabled = false;
  try { soundEnabled = runtime.readSound?.() === true; } catch { /* Optional preference. */ }
  let clearFailed = false;
  let soundPending = false;
  let nextSoundAt = 0;
  function sound(cue: SoundCue): void {
    if (!soundEnabled || !runtime.play || soundPending || runtime.now() < nextSoundAt) return;
    soundPending = true;
    nextSoundAt = runtime.now() + 90;
    void Promise.resolve().then(() => !stopped && ((cue !== "auto" && cue !== "auto-accent") || automatic) && runtime.play?.(cue)).catch(() => {
      // Audio feedback must not interfere with drawing or saving.
    }).finally(() => { soundPending = false; });
  }
  let automatic = false;
  let autoCue: { column: number; sound: "auto" | "auto-accent" | "full" } | undefined;
  let stopped = false;
  let dirty = false;
  let drawing = false;
  let redrawPending = false;
  let nextDrawAt = 0;
  let reportedDrawError = false;
  let reportedSaveError = false;
  let autoTimer: number | undefined;
  let saveTimer: number | undefined;
  let drawTimer: number | undefined;

  function persist(): boolean {
    if (saveTimer !== undefined) runtime.cancel(saveTimer);
    saveTimer = undefined;
    if (!dirty) return false;
    const previous = saveStatus;
    try {
      runtime.write(JSON.stringify(state));
      dirty = false;
      saveStatus = "saved";
      reportedSaveError = false;
    } catch {
      saveStatus = "failed";
      if (!reportedSaveError) runtime.report("could not save composition; it remains in this session.");
      reportedSaveError = true;
    }
    return saveStatus !== previous;
  }

  function changed(): void {
    // Browsing palettes must never replace a composition that could not be read.
    // The error menu's explicit New weave action clears this guard.
    if (loadUnavailable) return;
    dirty = true;
    // Keep an existing failure visible until an actual write succeeds.
    if (saveStatus !== "failed") saveStatus = "pending";
    if (saveTimer !== undefined) runtime.cancel(saveTimer);
    saveTimer = runtime.later(() => { if (persist()) requestDraw(); }, SAVE_IDLE_MS);
  }

  function pause(): void {
    automatic = false;
    autoCue = undefined;
    if (autoTimer !== undefined) runtime.cancel(autoTimer);
    autoTimer = undefined;
  }

  function snapshot(): ViewState {
    return {
      composition: { version: 1, palette: state.palette, thread: state.thread, columns: state.columns.slice() },
      screen, automatic, saveStatus, picker, restartSelected, clearFailed,
    };
  }

  // Only one HTTP draw at a time; a pending flag holds the newest state, not old frames.
  async function flush(): Promise<void> {
    if (stopped || drawing || !redrawPending) return;
    redrawPending = false;
    drawing = true;
    try {
      const frame = snapshot();
      await runtime.draw(frame);
      reportedDrawError = false;
      if (!stopped && screen === "loom" && frame.screen === "loom" && autoCue?.column === frame.composition.columns.length) {
        const cue = autoCue.sound;
        autoCue = undefined;
        sound(cue);
      }
    } catch {
      if (!reportedDrawError) runtime.report("display request failed; waiting for the next update.");
      reportedDrawError = true;
      nextDrawAt = runtime.now() + DRAW_BACKOFF_MS;
    } finally {
      drawing = false;
      if (redrawPending && !stopped) requestDraw();
    }
  }

  function requestDraw(): void {
    if (stopped) return;
    redrawPending = true;
    if (drawing || drawTimer !== undefined) return;
    const delay = Math.max(0, nextDrawAt - runtime.now());
    if (delay > 0) {
      drawTimer = runtime.later(() => { drawTimer = undefined; void flush(); }, delay);
    } else {
      void flush();
    }
  }

  function autoStep(): void {
    autoTimer = undefined;
    if (stopped || !automatic) return;
    // If the device is still painting, wait one more beat. Never catch up with hidden columns.
    if (!drawing && drawTimer === undefined && runtime.now() >= nextDrawAt) {
      // Retry an unacknowledged stitch instead of adding another behind it.
      if (!autoCue && turn(state, 1)) {
        const column = state.columns.length;
        changed();
        if (column === WIDTH) { pause(); persist(); }
        autoCue = { column, sound: column === WIDTH ? "full"
          : crossingColourChanged(state.columns, column - 1) ? "auto-accent" : "auto" };
      }
      requestDraw();
    }
    if (automatic) autoTimer = runtime.later(autoStep, AUTO_MS);
  }

  function toggleAutomatic(): void {
    if (automatic) { pause(); persist(); }
    else if (state.columns.length < WIDTH) {
      automatic = true;
      autoTimer = runtime.later(autoStep, AUTO_MS);
    } else return;
    requestDraw();
  }

  function openDrawing(): void {
    screen = "loom";
    restartSelected = false;
    requestDraw();
  }
  function newDrawing(): void {
    const next = newComposition();
    next.palette = state.palette;
    try {
      runtime.write(JSON.stringify(next));
    } catch {
      clearFailed = true;
      requestDraw();
      return;
    }
    if (saveTimer !== undefined) runtime.cancel(saveTimer);
    saveTimer = undefined;
    state = next;
    dirty = false;
    loadUnavailable = false;
    saveStatus = "saved";
    clearFailed = false;
    reportedSaveError = false;
    try { runtime.selectPalette?.(state.palette); } catch { /* The new drawing was saved. */ }
    openDrawing();
  }
  function back(): void {
    if (screen === "confirm") {
      clearFailed = false; screen = loadUnavailable ? "menu" : "options"; requestDraw(); return;
    }
    pause();
    persist();
    if (screen === "loom") {
      screen = "options"; restartSelected = false; requestDraw();
    } else if (screen === "options") {
      if (!(dirty && saveStatus === "failed")) {
        screen = "menu"; picker = state.palette;
      }
      requestDraw();
    } else if (dirty && saveStatus === "failed") {
      requestDraw();
    } else {
      stopped = true;
      redrawPending = false;
      if (drawTimer !== undefined) runtime.cancel(drawTimer);
      runtime.later(unbind, 0);
    }
  }
  function browse(direction: 1 | -1): void {
    const next = (picker + direction + 3) % 3;
    if (dirty) persist();
    if (dirty) { requestDraw(); return; }
    try {
      if (runtime.readPalette) {
        const target = restoreComposition(runtime.readPalette(next));
        target.palette = next;
        state = target;
      } else {
        const target = newComposition();
        target.palette = next;
        state = target;
      }
      loadUnavailable = false;
      saveStatus = "saved";
    } catch {
      loadUnavailable = true;
      saveStatus = "unavailable";
      state = newComposition();
      state.palette = next;
    }
    picker = next;
    requestDraw();
  }
  const unbind = runtime.onInput(event => {
    if (stopped) return;
    if (event.key === "encoder") {
      if (screen === "menu") browse(event.delta);
      else if (screen === "options") { restartSelected = !restartSelected; requestDraw(); }
      else if (screen === "loom") {
        const wasAutomatic = automatic;
        pause();
        const moved = turn(state, event.delta);
        if (moved) {
          changed();
          if (event.delta === 1) sound(state.columns.length === WIDTH ? "full" : "draw");
        }
        if (wasAutomatic) persist();
        if (moved || wasAutomatic) requestDraw();
      }
      return;
    }
    if (event.action !== "short") return;
    if (event.key === "back") { back(); return; }
    if (screen === "confirm") { if (event.key === "ok") newDrawing(); return; }
    if (screen === "options") {
      if (restartSelected) { clearFailed = false; screen = "confirm"; requestDraw(); }
      else openDrawing();
      return;
    }
    if (screen === "menu") {
      if (loadUnavailable) { clearFailed = false; screen = "confirm"; requestDraw(); return; }
      try { runtime.selectPalette?.(state.palette); } catch { /* Drawing is still available. */ }
      openDrawing();
      return;
    }
    if (event.key === "ok") { nextThread(state); changed(); sound("colour"); requestDraw(); }
    else if (event.key === "start") toggleAutomatic();
  });
  requestDraw();
}
