import { isPattern, newComposition, restoreComposition, type Pattern } from "./loom.ts";

const LEGACY = "composition-v1";
const SELECTION = "palette-v2";
const key = (palette: number, pattern: Pattern) => pattern === "original" ? `drawing-v2-${palette}` : `drawing-v3-${pattern}-${palette}`;
const selectionKey = (palette: number) => `pattern-v3-${palette}`;

export function createDrawingStorage(store: { getItem(key: string): string | null; setItem(key: string, value: string): void }) {
  function readPattern(palette: number, pattern: Pattern): string {
    const own = store.getItem(key(palette, pattern));
    let state = own === null ? newComposition() : restoreComposition(own);
    if (own === null && pattern === "original") {
      const legacy = store.getItem(LEGACY);
      if (legacy !== null) {
        const previous = restoreComposition(legacy);
        if (previous.palette === palette) state = previous;
      }
    }
    state.palette = palette;
    if (pattern === "original") delete state.pattern; else state.pattern = pattern;
    return JSON.stringify(state);
  }
  function readPalette(palette: number): string {
    const pattern = store.getItem(selectionKey(palette));
    return readPattern(palette, isPattern(pattern) ? pattern : "original");
  }
  return {
    read() {
      const current = store.getItem(SELECTION);
      const palette = current !== null && /^[012]$/.test(current) ? Number(current)
        : restoreComposition(store.getItem(LEGACY)).palette;
      return readPalette(palette);
    },
    readPalette,
    readPattern,
    selectPattern(palette: number, pattern: Pattern) { store.setItem(selectionKey(palette), pattern); },
    selectPalette(palette: number) { store.setItem(SELECTION, String(palette)); },
    write(value: string) {
      // Preserve both the original and Diamond Rug storage keys.
      const state = JSON.parse(value);
      if (!Number.isInteger(state.palette) || state.palette < 0 || state.palette > 2
        || (state.pattern !== undefined && !isPattern(state.pattern))) throw new Error("Invalid drawing slot");
      store.setItem(key(state.palette, state.pattern ?? "original"), value);
    },
  };
}
