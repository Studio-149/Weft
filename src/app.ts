import { WIDTH, changePalette, newComposition, nextThread, restoreComposition, turn, type Composition } from "./loom.ts";

export type SaveStatus = "saved" | "pending" | "failed" | "unavailable";
export interface ViewState {
  composition: Composition;
  screen: "menu" | "loom";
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
      screen, automatic, saveStatus,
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
      if (stopped) return;
      if (!reportedDrawError) runtime.report("display request failed; retrying in one second.");
      reportedDrawError = true;
      nextDrawAt = runtime.now() + DRAW_BACKOFF_MS;
      redrawPending = true;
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
      if (state.columns.length === WIDTH) { pause(); persist(); }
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

  const unbind = runtime.onInput(event => {
    if (stopped) return;
    if (event.key === "encoder") {
      if (screen === "menu") { changePalette(state, event.delta); changed(); requestDraw(); }
      else {
        const wasAutomatic = automatic;
        pause();
        const moved = turn(state, event.delta);
        if (moved) changed();
        // Taking over a running loom is also a deliberate pause/save boundary.
        if (wasAutomatic) persist();
        if (moved || wasAutomatic) requestDraw();
      }
      return;
    }
    if (event.action !== "short") return;
    if (event.key === "back") {
      pause();
      persist();
      if (screen === "loom") { screen = "menu"; requestDraw(); }
      else if (dirty && saveStatus === "failed") {
        // Keep the only copy alive. Back can retry; firmware long Back can still force exit.
        requestDraw();
      }
      else {
        stopped = true;
        redrawPending = false;
        if (drawTimer !== undefined) runtime.cancel(drawTimer);
        // An already-sent request may settle. Unbind after this callback returns.
        runtime.later(unbind, 0);
      }
    } else if (screen === "menu") {
      screen = "loom";
      if (loadUnavailable) { loadUnavailable = false; changed(); }
      requestDraw();
    } else if (event.key === "ok") {
      nextThread(state);
      changed();
      requestDraw();
    } else if (event.key === "start") {
      toggleAutomatic();
    }
  });
  requestDraw();
}
