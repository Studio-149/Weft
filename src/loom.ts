/** Small, serializable composition. No timers, device calls or growing history. */
export const WIDTH = 72;
export const HEIGHT = 16;
export const THREAD_COUNT = 3;
export const PALETTES = [
  { name: "Kilim", colors: ["#E66343", "#F5DBA3", "#7586D1"], shadows: ["#692D25", "#786448", "#343C68"] },
  { name: "After Hours", colors: ["#C66BFF", "#4C9FFF", "#FFBF55"], shadows: ["#592C70", "#234571", "#795324"] },
  { name: "Sea Glass", colors: ["#42DCC4", "#A4DFAD", "#F2F1DF"], shadows: ["#1E6259", "#4A654D", "#69695F"] },
] as const;

export interface Composition {
  version: 1;
  palette: number;
  thread: number;
  columns: number[];
}

export function newComposition(): Composition {
  return { version: 1, palette: 0, thread: 0, columns: [] };
}

function isIndex(value: unknown, limit: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value < limit;
}

/** Treat saved values as untrusted; reject an invalid snapshot as a whole. */
export function restoreComposition(raw: string | null): Composition {
  if (!raw || raw.length > 1024) return newComposition();
  try {
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== "object") return newComposition();
    const value = saved as Record<string, unknown>;
    if (value.version !== 1 || !isIndex(value.palette, PALETTES.length) || !isIndex(value.thread, THREAD_COUNT)
      || !Array.isArray(value.columns) || value.columns.length > WIDTH
      || !value.columns.every((column: unknown) => isIndex(column, THREAD_COUNT))) return newComposition();
    return { version: 1, palette: value.palette, thread: value.thread, columns: value.columns.slice() as number[] };
  } catch {
    return newComposition();
  }
}

/** Each encoder detent is exactly one column. Surplus input at either end is ignored. */
export function turn(state: Composition, direction: 1 | -1): boolean {
  if (direction === 1 && state.columns.length < WIDTH) {
    state.columns.push(state.thread);
    return true;
  }
  if (direction === -1 && state.columns.length > 0) {
    state.columns.pop();
    return true;
  }
  return false;
}

export function nextThread(state: Composition): void {
  state.thread = (state.thread + 1) % THREAD_COUNT;
}

export function changePalette(state: Composition, direction: 1 | -1): void {
  state.palette = (state.palette + direction + PALETTES.length) % PALETTES.length;
}

/** XPM2 fits one front element; 9 colours and 1,152 pixels remain bounded. */
export function weaveBitmap(state: Composition, menu: boolean): string {
  const palette = PALETTES[state.palette];
  const lines = ["! XPM2", `${WIDTH} ${HEIGHT} 9 1`, ". c #000000", "- c #10141A", "+ c #303540"];
  for (let i = 0; i < THREAD_COUNT; i += 1) {
    lines.push(`${i} c ${palette.colors[i]}`);
    lines.push(`${"abc"[i]} c ${palette.shadows[i]}`);
  }
  for (let y = 0; y < HEIGHT; y += 1) {
    let row = "";
    for (let x = 0; x < WIDTH; x += 1) {
      // The menu has a 28-column sample on the right, with space for its title.
      const sample = menu && x >= 44;
      const filled = !menu && x < state.columns.length;
      if (sample || filled) {
        const thread = sample ? Math.floor((x - 44) / 5) % THREAD_COUNT : state.columns[x];
        const over = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0;
        row += over ? String(thread) : "abc"[thread];
      } else if (menu) {
        row += ".";
      } else if (x === state.columns.length) {
        row += y % 4 < 2 ? "abc"[state.thread] : ".";
      } else {
        row += x % 2 === 0 && y % 4 === 0 ? "-" : ".";
      }
    }
    lines.push(row);
  }
  return lines.join("\n");
}
