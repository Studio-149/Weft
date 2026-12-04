import { newComposition, restoreComposition } from "./loom.ts";

const LEGACY = "composition-v1";
const SELECTION = "palette-v2";
const key = (palette: number) => `drawing-v2-${palette}`;

export function createDrawingStorage(store: { getItem(key: string): string | null; setItem(key: string, value: string): void }) {
  function readPalette(palette: number): string | null {
    const own = store.getItem(key(palette));
    if (own !== null) return own;
    const legacy = store.getItem(LEGACY);
    if (legacy !== null && restoreComposition(legacy).palette === palette) return legacy;
    return JSON.stringify({ ...newComposition(), palette });
  }
  return {
    read() {
      const current = store.getItem(SELECTION);
      const palette = current !== null && /^[012]$/.test(current) ? Number(current)
        : restoreComposition(store.getItem(LEGACY)).palette;
      return readPalette(palette);
    },
    readPalette,
    selectPalette(palette: number) { store.setItem(SELECTION, String(palette)); },
    write(value: string) {
      // One write for the active drawing. Other slots and the migration source stay untouched.
      const state = JSON.parse(value);
      if (!Number.isInteger(state.palette) || state.palette < 0 || state.palette > 2) throw new Error("Invalid palette");
      store.setItem(key(state.palette), value);
    },
  };
}
