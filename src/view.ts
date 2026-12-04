import type { device } from "@shared/device";
import { PALETTES, WIDTH, type Composition } from "./loom.ts";
import { weaveBitmap } from "./weave.ts";

import type { MenuItem, SaveStatus, Screen } from "./app.ts";

type Elements = Parameters<typeof device.DisplayDraw>[0]["elements"];
const BLANK = ["! XPM2", "72 16 1 1", ". c #000000", ...Array(16).fill(".".repeat(72))].join("\n");
const menuInfo = {
  draw: ["DRAW", "Keep drawing"],
  palette: ["PALETTE", "Recolour this drawing"],
  new: ["NEW DRAW", "Start a blank drawing"],
  sound: ["SOUND", "Optional soft clicks"],
};

/** Stable IDs and types; the rightmost 12 rear pixels stay with the system. */
export function frame(state: Composition, screen: Screen, automatic: boolean, saveStatus: SaveStatus = "saved",
  menuItem: MenuItem = "draw", soundEnabled = false, clearFailed = false): Elements {
  const loom = screen === "loom";
  const paletteMenu = screen === "palette";
  const confirm = screen === "confirm";
  const home = screen === "menu";
  const palette = PALETTES[state.palette];
  const count = state.columns.length;
  const empty = loom && count === 0;
  let frontTitle = loom ? (empty ? "TURN TO DRAW" : " ") : paletteMenu ? "COLOR" : confirm ? "CLEAR?" : menuInfo[menuItem][0];
  if (empty && automatic) frontTitle = "AUTO DRAW";
  if (home && menuItem === "sound") frontTitle = soundEnabled ? "SOUND ON" : "SOUND OFF";
  const title = loom ? palette.name.toUpperCase() : confirm ? "NEW DRAWING?" : paletteMenu ? "PALETTE" :
    menuItem === "new" ? "NEW DRAWING" : menuInfo[menuItem][0];
  const detail = loom ? "NEXT" : confirm ? "Replaces this drawing" : paletteMenu ? palette.name :
    menuItem === "draw" && count === 0 ? "Start drawing" : menuInfo[menuItem][1];
  let headerStatus = loom ? (count === WIDTH ? "FULL" : automatic ? "AUTO" : "MANUAL") :
    paletteMenu ? `${state.palette + 1}/3` : home ? `${(["draw", "palette", "new", "sound"] as MenuItem[]).indexOf(menuItem) + 1}/4` : " ";
  const hints = loom ? ["RIGHT Add / LEFT Undo", "OK    Next colour", "START Auto / BACK Menu"] :
    confirm ? ["OK    Clear and start", "BACK  Keep drawing", clearFailed ? "Not cleared. Try again." : "Palette stays the same"] :
    paletteMenu ? ["TURN  Choose a palette", "Same drawing, new colours", "OK Draw / BACK Menu"] :
    ["TURN  More options", menuItem === "sound" ? (soundEnabled ? "OK    Turn sound off" : "OK    Turn sound on") : "OK    Select", "BACK  Save & exit"];
  if (loom && count === WIDTH) hints[0] = "LEFT Undo / BACK Menu";
  if (saveStatus === "failed") {
    headerStatus = "UNSAVED";
    if (home) hints[2] = "BACK  Retry save";
    else if (loom) hints[2] = "UNSAVED: Back retries";
  } else if (saveStatus === "unavailable") {
    headerStatus = "LOAD FAILED";
    if (home) hints[2] = "Old drawing not changed";
  }

  const elements: Elements = [
    { type: "xpmbitmap", id: "weave", data: loom && !empty ? weaveBitmap(state, false) : paletteMenu ? weaveBitmap(state, true) : BLANK, x: 0, y: 0, z_index: 0 },
    { type: "text", id: "front-title", text: frontTitle, font: empty || frontTitle.length > 8 ? "small" : "bold", color: "#F6F1E7FF", align: paletteMenu ? "top_left" : "top_mid", x: paletteMenu ? 2 : 36, y: empty || frontTitle.length > 8 ? 4 : 2, z_index: 1 },
    { type: "rectangle", id: "back-background", display: "back", x: 0, y: 0, width: 148, height: 80, fill: "solid", fill_colors: ["#000000FF"], border_width: 0, z_index: 0 },
    { type: "text", id: "back-title", display: "back", text: title, font: "bold", color: "#FFFFFFFF", x: 2, y: 2, z_index: 1 },
    { type: "text", id: "back-status", display: "back", text: headerStatus, font: "small", color: saveStatus === "unavailable" || saveStatus === "failed" ? "#FFFFFFFF" : "#BBBBBBFF", align: "top_right", x: 144, y: 3, z_index: 1 },
    { type: "text", id: "back-detail-label", display: "back", text: detail, font: "small", color: loom ? "#999999FF" : "#FFFFFFFF", x: 2, y: 20, z_index: 1 },
    { type: "text", id: "back-thread", display: "back", text: loom ? palette.threads[state.thread].toUpperCase() : " ", font: "bold", color: "#FFFFFFFF", x: 32, y: 19, z_index: 1 },
    { type: "text", id: "back-count", display: "back", text: loom ? `${count}/${WIDTH}` : " ", font: "small", color: "#BBBBBBFF", align: "top_right", x: 144, y: 20, z_index: 1 },
    { type: "rectangle", id: "back-progress-track", display: "back", x: 2, y: 34, width: 142, height: 1, fill: "solid", fill_colors: [loom ? "#333333FF" : "#000000FF"], border_width: 0, z_index: 1 },
    { type: "rectangle", id: "back-progress-fill", display: "back", x: 2, y: 34, width: Math.max(1, Math.round(count * 142 / WIDTH)), height: 1, fill: "solid", fill_colors: [loom && count > 0 ? "#BBBBBBFF" : "#000000FF"], border_width: 0, z_index: 2 },
  ];
  for (let i = 0; i < hints.length; i += 1) {
    elements.push({ type: "text", id: `back-hint-${i}`, display: "back", text: hints[i], font: "small", color: saveStatus === "failed" && i === 2 ? "#FFFFFFFF" : "#BBBBBBFF", x: 2, y: 41 + i * 13, z_index: 1 });
  }
  return elements;
}
