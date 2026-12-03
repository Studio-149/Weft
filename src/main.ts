import { device } from "@shared/device";
import manifest from "./appmeta/manifest.json";
import { WIDTH, changePalette, newComposition, nextThread, restoreComposition, turn } from "./loom";
import { frame, type Screen } from "./view";

const SAVE_KEY = "composition-v1";
const AUTO_MS = 500;
const SAVE_IDLE_MS = 1000;

function main(): void {
  let state = newComposition();
  try { state = restoreComposition(localStorage.getItem(SAVE_KEY)); }
  catch { console.error("Weft: saved composition unavailable; starting empty."); }

  let screen: Screen = "menu";
  let automatic = false;
  let stopped = false;
  let dirty = false;
  let writing = false;
  let redrawPending = false;
  let nextDrawAt = 0;
  let reportedDrawError = false;
  let reportedSaveError = false;
  let autoTimer: ReturnType<typeof setInterval> | undefined;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  let drawTimer: ReturnType<typeof setTimeout> | undefined;

  function save(): void {
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = undefined;
    if (!dirty) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      dirty = false;
      reportedSaveError = false;
    } catch {
      if (!reportedSaveError) console.error("Weft: could not save composition.");
      reportedSaveError = true;
    }
  }

  function changed(): void {
    dirty = true;
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = setTimeout(save, SAVE_IDLE_MS);
  }

  function pause(): void {
    automatic = false;
    if (autoTimer !== undefined) clearInterval(autoTimer);
    autoTimer = undefined;
  }

  // Only one HTTP draw at a time. Input coalesces into the latest state, never a frame queue.
  async function flush(): Promise<void> {
    if (stopped || writing || !redrawPending) return;
    redrawPending = false;
    writing = true;
    try {
      await device.DisplayDraw({ application_name: manifest.id, priority: 50, elements: frame(state, screen, automatic) });
      reportedDrawError = false;
    } catch {
      if (!reportedDrawError) console.error("Weft: display request failed; waiting for the next update.");
      reportedDrawError = true;
      nextDrawAt = Date.now() + 1000;
    } finally {
      writing = false;
      if (redrawPending && !stopped) requestDraw();
    }
  }

  function requestDraw(): void {
    if (stopped) return;
    redrawPending = true;
    if (writing || drawTimer !== undefined) return;
    const delay = Math.max(0, nextDrawAt - Date.now());
    if (delay > 0) {
      drawTimer = setTimeout(() => { drawTimer = undefined; void flush(); }, delay);
    } else {
      void flush();
    }
  }

  function toggleAutomatic(): void {
    if (automatic) { pause(); save(); }
    else if (state.columns.length < WIDTH) {
      automatic = true;
      autoTimer = setInterval(() => {
        if (stopped) return;
        if (turn(state, 1)) changed();
        if (state.columns.length === WIDTH) { pause(); save(); }
        requestDraw();
      }, AUTO_MS);
    } else return;
    requestDraw();
  }

  const unbind = listen("input", (event) => {
    if (stopped) return;
    if (event.key === "encoder") {
      if (screen === "menu") { changePalette(state, event.delta); changed(); requestDraw(); }
      else {
        const wasAutomatic = automatic;
        pause();
        const moved = turn(state, event.delta);
        if (moved) changed();
        if (moved || wasAutomatic) requestDraw();
      }
      return;
    }
    if (event.action !== "short") return;
    if (event.key === "back") {
      pause();
      save();
      if (screen === "loom") { screen = "menu"; requestDraw(); }
      else {
        stopped = true;
        redrawPending = false;
        if (drawTimer !== undefined) clearTimeout(drawTimer);
        // An already-sent request may settle; no subsequent frame is sent after shutdown.
        setTimeout(unbind, 0);
      }
    } else if (screen === "menu") {
      screen = "loom";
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

main();
