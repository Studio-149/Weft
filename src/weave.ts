import { HEIGHT, PALETTES, WIDTH, crossingThread, rugThread, weaveCrossing, type Composition } from "./loom.ts";

const LIGHT = "hij";
const SHADE = "abc";
const FIELD = "ABC";

function highlight(hex: string): string {
  let result = "#";
  for (let offset = 1; offset < 7; offset += 2) {
    const channel = parseInt(hex.slice(offset, offset + 2), 16);
    const value = Math.round(channel + (255 - channel) * 0.24).toString(16);
    result += value.length === 1 ? `0${value}` : value;
  }
  return result;
}

function ribbon(thread: number, distance: number): string {
  if (distance === -2) return LIGHT[thread];
  if (distance === 2) return SHADE[thread];
  return String(thread);
}

/** Two shaded ribbons alternate over/under at their crossings. */
function wovenPixel(x: number, y: number, thread: number): string {
  const phase = x % 24;
  const triangle = phase <= 12 ? phase : 24 - phase;
  const centre = 2 + Math.round(triangle * 11 / 12);
  const weft = y - centre;
  const warp = y - (15 - centre);
  const crossing = weaveCrossing(x);
  const warpThread = crossingThread(thread, crossing);
  const over = crossing === 0 ? weft : warp;
  const under = crossing === 0 ? warp : weft;
  const overThread = crossing === 0 ? thread : warpThread;
  const underThread = crossing === 0 ? warpThread : thread;
  if (Math.abs(over) <= 2) return ribbon(overThread, over);
  // A one-pixel seam keeps the crossing legible on the LED matrix.
  if (Math.abs(over) <= 3) return ".";
  if (Math.abs(under) <= 2) return ribbon(underThread, under);
  return ".";
}

function diamondPixel(x: number, y: number, thread: number): string {
  const u = x % 18;
  const accent = rugThread(x, thread);
  const radius = Math.abs(u - 8.5) * 0.8 + Math.abs(y - 7.5);
  if (y === 0 || y === 15) return String(thread);
  if (y === 1 || y === 14) return SHADE[thread];
  if (radius < 3) return String((accent + 1) % 3);
  if (radius < 4.2) return SHADE[accent];
  if (radius < 6) return String(accent);
  if (radius < 7.2) return SHADE[accent];
  if ((u === 0 || u === 17) && y >= 6 && y <= 9) return y === 7 || y === 8 ? LIGHT[thread] : SHADE[thread];
  return FIELD[thread];
}

function darkened(hex: string): string {
  let result = "#";
  for (let offset = 1; offset < 7; offset += 2) {
    const value = Math.round(parseInt(hex.slice(offset, offset + 2), 16) * 0.74).toString(16);
    result += value.length === 1 ? `0${value}` : value;
  }
  return result;
}

/** One native XPM2, with at most 14 colours and exactly 72×16 pixels. */
export function weaveBitmap(state: Composition, menu: boolean): string {
  const palette = PALETTES[state.palette];
  const rug = state.pattern === "rug";
  const pixel = rug ? diamondPixel : wovenPixel;
  const lines = ["! XPM2", `${WIDTH} ${HEIGHT} ${rug ? 14 : 11} 1`, ". c #000000", ": c #171E28"];
  for (let i = 0; i < 3; i += 1) {
    lines.push(`${i} c ${palette.colors[i]}`);
    lines.push(`${SHADE[i]} c ${palette.shadows[i]}`);
    lines.push(`${LIGHT[i]} c ${highlight(palette.colors[i])}`);
    if (rug) lines.push(`${FIELD[i]} c ${darkened(palette.shadows[i])}`);
  }
  for (let y = 0; y < HEIGHT; y += 1) {
    let row = "";
    for (let x = 0; x < WIDTH; x += 1) {
      if (menu) {
        if (x >= 36) { const i = x - 36; row += pixel(i, y, state.columns[i] ?? state.thread); }
        else if (y >= 13 && y <= 14 && x >= 3 && x <= 22 && (x - 3) % 8 < 4) {
          row += Math.floor((x - 3) / 8) === state.palette ? "0" : ":";
        } else row += ".";
      } else if (x < state.columns.length) {
        row += pixel(x, y, state.columns[x]);
      } else if (x === state.columns.length && y >= 2 && y <= 13) {
        // A still shuttle shows the colour of the next column, without blinking.
        row += y >= 6 && y <= 9 ? String(state.thread) : SHADE[state.thread];
      } else {
        // Quiet warp guides make empty space intentional without competing with the piece.
        row += x % 6 === 5 && y >= 2 && y <= 13 && y % 3 !== 0 ? ":" : ".";
      }
    }
    lines.push(row);
  }
  return lines.join("\n");
}
