import type { device } from "@shared/device";
import { PALETTES, PATTERNS, PATTERN_NAMES, WIDTH, type Composition, type Pattern } from "./loom.ts";
import { weaveBitmap } from "./weave.ts";

import type { SaveStatus, Screen } from "./app.ts";

type Elements = Parameters<typeof device.DisplayDraw>[0]["elements"];
const BLANK = ["! XPM2", "72 16 1 1", ". c #000000", ...Array(16).fill(".".repeat(72))].join("\n");
const SHORT = ["KILIM", "NIGHT", "SEA"];
const PATTERN_LABELS: Record<Pattern, readonly [string, string?]> = {
  original: ["ORIGINAL"], rug: ["DIAMOND", "RUG"], herringbone: ["HERRING", "BONE"], patchwork: ["PATCH", "WORK"],
};

export function frame(state: Composition, screen: Screen, automatic: boolean, saveStatus: SaveStatus = "saved",
  picker = state.palette, clearFailed = false, optionIndex = 0, patternPreview: Pattern = "original", patternFailed = false, patternFromPalette = false, recovering = false): Elements {
  const loom = screen === "loom";
  const home = screen === "menu";
  const paletteMenu = home;
  const confirm = screen === "confirm";
  const options = screen === "options";
  const patternMenu = screen === "pattern";
  const card = paletteMenu || patternMenu;
  const [patternTop, patternBottom] = PATTERN_LABELS[patternPreview];
  const patternIndex = PATTERNS.indexOf(patternPreview);
  const optionNames = ["Resume", "Start Fresh", "Pattern"];
  const palette = PALETTES[state.palette];
  const count = state.columns.length;
  const empty = loom && count === 0;
  let frontTitle = "SETUP";
  if (loom) frontTitle = empty ? (automatic ? "AUTO DRAW" : "TURN TO DRAW") : " ";
  else if (paletteMenu) frontTitle = SHORT[picker];
  else if (confirm) frontTitle = recovering ? "LOAD FAILED" : "CLEAR?";
  else if (options) frontTitle = optionNames[optionIndex].toUpperCase();
  else if (patternMenu) frontTitle = patternTop;
  const title = loom || paletteMenu ? palette.name.toUpperCase() : confirm ? "START FRESH?" : options ? "DRAWING" : patternMenu ? "PATTERN" : "SETUP";
  const patternName = PATTERN_NAMES[recovering ? patternPreview : state.pattern ?? "original"];
  const detail = loom ? "NEXT" : confirm ? `Clear ${patternName} only` :
    options ? `${palette.name} / ${patternName}` :
    paletteMenu ? (count ? `${patternName}  ${count}/72` : `${patternName}  / empty`) :
    patternMenu ? `${PATTERN_NAMES[patternPreview]}  /  ${palette.name}` : "Sound";
  let headerStatus = loom ? (count === WIDTH ? "FULL" : automatic ? "AUTO" : "MANUAL") :
    home ? `${picker + 1}/${PALETTES.length}` : patternMenu ? `${patternIndex + 1}/${PATTERNS.length}` : " ";
  const hints = loom ? ["RIGHT Add / LEFT Undo", "OK    Next colour", "START Auto / BACK Options"] :
    confirm ? ["OK    Clear and start", "BACK  Cancel", clearFailed ? "Not cleared. Try again." : "Other drawings stay saved"] :
    options ? optionNames.map((name, i) => `${i === optionIndex ? ">" : " "}  ${name}`) :
    patternMenu ? ["TURN  Preview patterns", "OK / START  Open drawing",
      patternFailed ? "Not opened. Try again." : patternFromPalette ? "BACK  Palettes" : "BACK  Drawing options"] :
    paletteMenu ? ["TURN  Choose a palette", "OK / START  Patterns", "BACK  Save & exit"] :
    ["BACK  Palettes", "", ""];
  if (loom && count === WIDTH) hints[0] = "FULL  BACK for Start Fresh";
  if (saveStatus === "failed") {
    headerStatus = "UNSAVED";
    hints[2] = "BACK  Retry save";
  } else if (saveStatus === "unavailable") {
    headerStatus = "LOAD FAILED";
  }
  const compact = empty || frontTitle.length > 8 || card;

  const preview: Composition | undefined = patternMenu ? {
    version: 1, palette: state.palette, thread: 0, columns: Array(WIDTH).fill(0),
    ...(patternPreview === "original" ? {} : { pattern: patternPreview }),
  } : undefined;
  const elements: Elements = [
    { type: "xpmbitmap", id: "weave", data: preview ? weaveBitmap(preview, true, { index: patternIndex, count: PATTERNS.length }) : loom && !empty ? weaveBitmap(state, false) : paletteMenu ? weaveBitmap(state, true) : BLANK, x: 0, y: 0, z_index: 0 },
    { type: "text", id: "front-title", text: frontTitle, font: compact ? "small" : "bold", color: card ? palette.colors[0] + "FF" : "#F6F1E7FF", align: card ? "top_left" : "top_mid", x: card ? 2 : 36, y: patternMenu && patternBottom ? 0 : compact ? 4 : 2, z_index: 1 },
    { type: "text", id: "front-subtitle", text: patternMenu ? patternBottom ?? " " : " ", font: "small", color: card ? palette.colors[0] + "FF" : "#F6F1E7FF", align: "top_left", x: 2, y: 6, z_index: 1 },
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
