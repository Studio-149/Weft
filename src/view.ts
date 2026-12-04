import type { device } from "@shared/device";
import { PALETTES, WIDTH, type Composition } from "./loom.ts";
import { weaveBitmap } from "./weave.ts";

export type Screen = "menu" | "loom";
export type SaveStatus = "saved" | "pending" | "failed" | "unavailable";
type Elements = Parameters<typeof device.DisplayDraw>[0]["elements"];

/** Stable IDs and types across modes; the rightmost 12 rear pixels stay with the system. */
export function frame(state: Composition, screen: Screen, automatic: boolean, saveStatus: SaveStatus = "saved"): Elements {
  const menu = screen === "menu";
  const palette = PALETTES[state.palette];
  const count = state.columns.length;
  const status = count === WIDTH ? "FULL" : automatic ? "AUTO" : "PAUSED";
  const hints = menu
    ? ["TURN  Choose palette", "OK / START  Open loom", "BACK  Save & exit"]
    : ["TURN  Weave / undo", "OK    Next thread", "START Auto / BACK Menu"];
  if (saveStatus === "failed") {
    if (menu) {
      hints[0] = "BACK  Retry save";
      hints[1] = "OK    Keep weaving";
      hints[2] = "HOLD BACK  Discard";
    } else hints[2] = "UNSAVED: Back retries";
  } else if (saveStatus === "unavailable") {
    if (menu) {
      hints[1] = "OK / START  New weave";
      hints[2] = "BACK  Exit";
    } else hints[2] = "LOAD FAILED / BACK Menu";
  }
  const headerStatus = saveStatus === "unavailable" ? "LOAD FAILED"
    : menu && saveStatus === "failed" ? "UNSAVED"
    : menu ? `${state.palette + 1}/3` : status;

  const elements: Elements = [
    { type: "xpmbitmap", id: "weave", data: weaveBitmap(state, menu), x: 0, y: 0, z_index: 0 },
    { type: "text", id: "front-title", text: menu ? "WEFT" : " ", font: "bold", color: "#F6F1E7FF", x: 2, y: 1, z_index: 1 },
    { type: "rectangle", id: "back-background", display: "back", x: 0, y: 0, width: 148, height: 80, fill: "solid", fill_colors: ["#000000FF"], border_width: 0, z_index: 0 },
    { type: "text", id: "back-title", display: "back", text: menu ? "WEFT" : palette.name.toUpperCase(), font: "bold", color: "#FFFFFFFF", x: 2, y: 2, z_index: 1 },
    { type: "text", id: "back-status", display: "back", text: headerStatus, font: "small", color: saveStatus === "unavailable" || saveStatus === "failed" ? "#FFFFFFFF" : "#BBBBBBFF", align: "top_right", x: 144, y: 3, z_index: 1 },
    { type: "text", id: "back-detail-label", display: "back", text: menu ? palette.name : "NEXT", font: "small", color: menu ? "#FFFFFFFF" : "#999999FF", x: 2, y: 20, z_index: 1 },
    { type: "text", id: "back-thread", display: "back", text: menu ? " " : palette.threads[state.thread].toUpperCase(), font: "bold", color: "#FFFFFFFF", x: 32, y: 19, z_index: 1 },
    { type: "text", id: "back-count", display: "back", text: menu ? " " : `${count}/${WIDTH}`, font: "small", color: "#BBBBBBFF", align: "top_right", x: 144, y: 20, z_index: 1 },
    { type: "rectangle", id: "back-progress-track", display: "back", x: 2, y: 34, width: 142, height: 1, fill: "solid", fill_colors: [menu ? "#000000FF" : "#333333FF"], border_width: 0, z_index: 1 },
    { type: "rectangle", id: "back-progress-fill", display: "back", x: 2, y: 34, width: Math.max(1, Math.round(count * 142 / WIDTH)), height: 1, fill: "solid", fill_colors: [!menu && count > 0 ? "#BBBBBBFF" : "#000000FF"], border_width: 0, z_index: 2 },
  ];
  for (let i = 0; i < hints.length; i += 1) {
    elements.push({ type: "text", id: `back-hint-${i}`, display: "back", text: hints[i], font: "small", color: saveStatus === "failed" && i === 2 ? "#FFFFFFFF" : "#BBBBBBFF", x: 2, y: 41 + i * 13, z_index: 1 });
  }
  return elements;
}
