import { device } from "@shared/device";
import { PALETTES, WIDTH, weaveBitmap, type Composition } from "./loom";

export type Screen = "menu" | "loom";
type Elements = Parameters<typeof device.DisplayDraw>[0]["elements"];

/** Stable element IDs/types across modes; the rear keeps its system-icon margin. */
export function frame(state: Composition, screen: Screen, automatic: boolean): Elements {
  const menu = screen === "menu";
  const palette = PALETTES[state.palette];
  const status = state.columns.length === WIDTH ? "FULL" : automatic ? "AUTO" : "PAUSED";
  const hints = menu
    ? ["TURN  Choose palette", "OK    Open loom", "BACK  Exit"]
    : ["TURN  Weave / undo", `OK    Thread ${state.thread + 1}/3`, "START Auto / BACK Menu"];
  const elements: Elements = [
    { type: "xpmbitmap", id: "weave", data: weaveBitmap(state, menu), x: 0, y: 0, z_index: 0 },
    { type: "text", id: "front-title", text: menu ? "WEFT" : " ", font: "bold", color: "#F5DBA3FF", x: 1, y: 2, z_index: 1 },
    { type: "rectangle", id: "back-background", display: "back", x: 0, y: 0, width: 148, height: 80, fill: "solid", fill_colors: ["#000000FF"], border_width: 0, z_index: 0 },
    { type: "text", id: "back-title", display: "back", text: "WEFT", font: "large", color: "#FFFFFFFF", x: 2, y: 2, z_index: 1 },
    { type: "text", id: "back-status", display: "back", text: menu ? palette.name : `${state.columns.length}/${WIDTH} ${status}`, font: "small", color: "#CCCCCCFF", x: 2, y: 19, z_index: 1 },
  ];
  for (let i = 0; i < hints.length; i += 1) {
    elements.push({ type: "text", id: `back-hint-${i}`, display: "back", text: hints[i], font: "small", color: "#CCCCCCFF", x: 2, y: 36 + i * 13, z_index: 1 });
  }
  return elements;
}
