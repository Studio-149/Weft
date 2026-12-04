import { WIDTH, changePalette, newComposition, nextThread, restoreComposition, turn, type Composition } from "./loom.ts";

export type Screen = "menu" | "palette" | "confirm" | "loom";
export type MenuItem = "draw" | "palette" | "new" | "sound";
export type SoundCue = "draw" | "colour" | "full";
const HOME: MenuItem[] = ["draw", "palette", "new", "sound"];
export type SaveStatus = "saved" | "pending" | "failed" | "unavailable";
export interface ViewState {
  composition: Composition;
  screen: Screen;
  menuItem?: MenuItem;
  soundEnabled?: boolean;
  clearFailed?: boolean;
  automatic: boolean;
  saveStatus: SaveStatus;
}

/** Small bindings for real device I/O and deterministic failure/lifecycle tests. */
export interface WeftRuntime {
  read(): string | null;
  write(value: string): void;
  draw(view: ViewState): Promise<void>;
  onInput(handler: (event: BusyInputEvent) => void): () => void;
  later(callback: () => void, milliseconds: number): number;
  cancel(timer: number): void;
  now(): number;
  report(message: string): void;
  readSound?(): boolean;
  writeSound?(enabled: boolean): void;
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
  let menuIndex = 0;
  let soundEnabled = false;
  try { soundEnabled = runtime.readSound?.() === true; } catch { /* Optional preference. */ }
  let clearFailed = false;
  let soundPending = false;
  let nextSoundAt = 0;
  function sound(cue: SoundCue): void {
    if (!soundEnabled || !runtime.play || soundPending || runtime.now() < nextSoundAt) return;
    soundPending = true;
    nextSoundAt = runtime.now() + 90;
    void Promise.resolve().then(() => !stopped && runtime.play?.(cue)).catch(() => {
      // Audio feedback must not interfere with drawing or saving.
    }).finally(() => { soundPending = false; });
  }
  let automatic = false;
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
    if (autoTimer !== undefined) runtime.cancel(autoTimer);
    autoTimer = undefined;
  }

  function snapshot(): ViewState {
    return {
      composition: { version: 1, palette: state.palette, thread: state.thread, columns: state.columns.slice() },
      screen, automatic, saveStatus, menuItem: HOME[menuIndex], soundEnabled, clearFailed,
    };
  }

  // Only one HTTP draw at a time; a pending flag holds the newest state, not old frames.
  async function flush(): Promise<void> {
    if (stopped || drawing || !redrawPending) return;
    redrawPending = false;
    drawing = true;
    try {
      await runtime.draw(snapshot());
      reportedDrawError = false;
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
      if (turn(state, 1)) changed();
      if (state.columns.length === WIDTH) { pause(); persist(); sound("full"); }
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
    menuIndex = 0;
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
    openDrawing();
  }
  function back(): void {
    if (screen === "confirm") {
      clearFailed = false; screen = "menu"; requestDraw(); return;
    }
    if (screen === "palette") {
      persist(); screen = "menu"; menuIndex = 0; requestDraw(); return;
    }
    pause();
    persist();
    if (screen === "loom") { screen = "menu"; menuIndex = 0; requestDraw(); }
    else if (dirty && saveStatus === "failed") {
      requestDraw();
    } else {
      stopped = true;
      redrawPending = false;
      if (drawTimer !== undefined) runtime.cancel(drawTimer);
      runtime.later(unbind, 0);
    }
  }
  const unbind = runtime.onInput(event => {
    if (stopped) return;
    if (event.key === "encoder") {
      if (screen === "menu") {
        menuIndex = (menuIndex + event.delta + HOME.length) % HOME.length;
        requestDraw();
      } else if (screen === "palette") {
        changePalette(state, event.delta); changed(); requestDraw();
      } else if (screen === "loom") {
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
    if (screen === "palette") { openDrawing(); return; }
    if (screen === "menu") {
      const item = HOME[menuIndex];
      if (item === "draw" && !loadUnavailable) openDrawing();
      else if (item === "draw" || item === "new") { clearFailed = false; screen = "confirm"; requestDraw(); }
      else if (item === "palette") { screen = "palette"; requestDraw(); }
      else {
        const next = !soundEnabled;
        try { runtime.writeSound?.(next); soundEnabled = next; } catch { /* Do not show a toggle that failed to save. */ }
        if (soundEnabled) sound("colour");
        requestDraw();
      }
      return;
    }
    if (event.key === "ok") { nextThread(state); changed(); sound("colour"); requestDraw(); }
    else if (event.key === "start") toggleAutomatic();
  });
  requestDraw();
}
