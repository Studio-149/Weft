/** Small, serializable composition. No timers, device calls or growing history. */
export const WIDTH = 72;
export const HEIGHT = 16;
export const THREAD_COUNT = 3;
export const PALETTES = [
  { name: "Kilim", threads: ["Clay", "Oat", "Indigo"], colors: ["#E66343", "#F5DBA3", "#7586D1"], shadows: ["#692D25", "#786448", "#343C68"] },
  { name: "After Hours", threads: ["Orchid", "Cobalt", "Amber"], colors: ["#C66BFF", "#4C9FFF", "#FFBF55"], shadows: ["#592C70", "#234571", "#795324"] },
  { name: "Sea Glass", threads: ["Jade", "Mint", "Pearl"], colors: ["#42DCC4", "#A4DFAD", "#F2F1DF"], shadows: ["#1E6259", "#4A654D", "#69695F"] },
] as const;

/** Longitudinal colour bands shared by the visible crossing and Auto audio. */
export function weaveCrossing(column: number): number {
  return Math.floor(column / 12) % 2;
}

export function crossingThread(thread: number, crossing: number): number {
  return (thread + 1 + crossing) % THREAD_COUNT;
}

export type Pattern = "original" | "rug";
export const PATTERN_NAMES: Record<Pattern, string> = { original: "Original", rug: "Diamond Rug" };
export function rugThread(column: number, thread: number): number {
  return (thread + 1 + Math.floor(column / 18)) % THREAD_COUNT;
}
export function crossingColourChanged(columns: readonly number[], column: number, pattern?: Pattern): boolean {
  if (column <= 0) return false;
  return pattern === "rug"
    ? rugThread(column - 1, columns[column - 1]) !== rugThread(column, columns[column])
    : crossingThread(columns[column - 1], weaveCrossing(column - 1))
      !== crossingThread(columns[column], weaveCrossing(column));
}

export interface Composition {
  version: 1;
  palette: number;
  thread: number;
  columns: number[];
  pattern?: "rug";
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
    return { version: 1, palette: value.palette, thread: value.thread, columns: value.columns.slice() as number[],
      ...(value.pattern === "rug" ? { pattern: "rug" } : {}) };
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

