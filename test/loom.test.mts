import { test } from "node:test";
import assert from "node:assert/strict";
import { WIDTH, HEIGHT, PALETTES, PATTERNS, crossingColourChanged, motifWidth, securedColumns, stitchCue, newComposition, restoreComposition, turn, nextThread, changePalette } from "../src/loom.ts";
import { weaveBitmap } from "../src/weave.ts";

test("one detent adds or undoes one column, with hard canvas boundaries", () => {
  const state = newComposition();
  assert.equal(turn(state, -1), false);
  for (let i = 0; i < WIDTH + 20; i += 1) turn(state, 1);
  assert.equal(state.columns.length, WIDTH);
  assert.equal(turn(state, 1), false);
  for (let i = 0; i < WIDTH + 20; i += 1) turn(state, -1);
  assert.deepEqual(state.columns, []);
});

test("new thread affects future columns; undo removes only the newest column", () => {
  const state = newComposition();
  turn(state, 1); nextThread(state); turn(state, 1); nextThread(state); turn(state, 1);
  assert.deepEqual(state.columns, [0, 1, 2]);
  turn(state, -1);
  assert.deepEqual(state.columns, [0, 1]);
  assert.equal(state.thread, 2);
});

test("palette wraps both ways and recolours without changing composition", () => {
  const state = newComposition();
  turn(state, 1); nextThread(state); turn(state, 1);
  const before = weaveBitmap(state, false);
  changePalette(state, -1);
  assert.equal(state.palette, PALETTES.length - 1);
  assert.deepEqual(state.columns, [0, 1]);
  assert.notEqual(weaveBitmap(state, false), before);
  changePalette(state, 1);
  assert.equal(state.palette, 0);
});

test("bounded saved composition round-trips independently of session mode", () => {
  const state = newComposition();
  changePalette(state, 1); nextThread(state);
  for (let i = 0; i < WIDTH; i += 1) turn(state, 1);
  const restored = restoreComposition(JSON.stringify(state));
  assert.deepEqual(restored, state);
  assert.notEqual(restored.columns, state.columns);
  assert.ok(JSON.stringify(state).length < 256);
  assert.equal("automatic" in restored, false);
});

test("corrupt, unknown, oversized and out-of-range saves fall back to empty", () => {
  const valid = newComposition();
  const invalid = [null, "", "oops", "null", "[]", "{}", " ".repeat(1025),
    JSON.stringify({ ...valid, version: 2 }), JSON.stringify({ ...valid, palette: -1 }),
    JSON.stringify({ ...valid, thread: 3 }), JSON.stringify({ ...valid, columns: [0, 1, 0.5] }),
    JSON.stringify({ ...valid, columns: ["1"] }), JSON.stringify({ ...valid, columns: Array(73).fill(0) })];
  for (const raw of invalid) assert.deepEqual(restoreComposition(raw), valid);
});

test("every palette and mode emits a bounded, valid native XPM2 grid", () => {
  const state = newComposition();
  for (let i = 0; i < 40; i += 1) { nextThread(state); turn(state, 1); }
  for (let palette = 0; palette < PALETTES.length; palette += 1) {
    for (const menu of [false, true]) {
      const bitmap = weaveBitmap(state, menu);
      const lines = bitmap.split("\n");
      assert.equal(lines[0], "! XPM2");
      const [width, height, colours, cpp] = lines[1].split(" ").map(Number);
      assert.equal(width, WIDTH); assert.equal(height, HEIGHT); assert.equal(cpp, 1);
      assert.ok(colours > 0 && colours <= 32);
      assert.equal(lines.length, 2 + colours + HEIGHT);
      const keys = new Set(lines.slice(2, 2 + colours).map(line => line[0]));
      for (const row of lines.slice(2 + colours)) {
        assert.equal(row.length, WIDTH);
        for (const pixel of row) assert.ok(keys.has(pixel));
      }
      assert.ok(bitmap.length < 1500);
    }
    changePalette(state, 1);
  }
});

test("Diamond Rug fills all rows for every palette while the original still renders unchanged", () => {
  const state = {...newComposition(), columns: Array(WIDTH).fill(0)};
  for(let palette=0; palette<PALETTES.length; palette+=1) {
    state.palette=palette;
    const original=weaveBitmap(state,false);
    const rug=weaveBitmap({...state,pattern:"rug"},false);
    assert.notEqual(rug,original);
    assert.match(rug,/72 16 14 1/);
    const rows=rug.split("\n").slice(-16);
    assert.equal(rows.length,16);
    assert.ok(rows.every(row=>row.length===72 && !row.includes(".")));
    assert.equal(weaveBitmap(state,false),original);
  }
});

test("every artwork differs, fills the intended footprint, and stays unchanged behind the shuttle", () => {
  for (let palette = 0; palette < PALETTES.length; palette++) {
    const outputs = new Set<string>();
    for (const pattern of PATTERNS) {
      const state = {...newComposition(), palette, pattern: pattern === "original" ? undefined : pattern,
        columns: Array(WIDTH).fill(0)};
      const bitmap = weaveBitmap(state,false);
      outputs.add(bitmap);
      const rows = bitmap.split("\n").slice(-16);
      if (pattern !== "original") assert.ok(rows.every(row => row.length === 72 && !row.includes(".")));
      state.columns = [0,1,2,1];
      const before = weaveBitmap(state,false).split("\n").slice(-16);
      nextThread(state); turn(state, 1); turn(state, -1);
      const after = weaveBitmap(state,false).split("\n").slice(-16);
      assert.deepEqual(after.map(row=>row.slice(0,4)),before.map(row=>row.slice(0,4)));
    }
    assert.equal(outputs.size, PATTERNS.length);
  }
  const columns = Array(WIDTH).fill(0);
  assert.deepEqual(PATTERNS.map(pattern => {
    return columns.findIndex((_, i) => crossingColourChanged(columns, i, pattern));
  }),[12,18,8,9]);
});

test("all denser motifs visibly lock at the exact stitch that selects the completion sound", () => {
  for (const pattern of ["rug","herringbone","patchwork"] as const) {
    const size = motifWidth(pattern);
    const state = {...newComposition(), pattern, columns: Array(size-1).fill(0)};
    const unfinished = weaveBitmap(state,false).split("\n").slice(-16);
    assert.equal(securedColumns(size-1,pattern),0);
    assert.equal(stitchCue(size-2,size-1,pattern),"thread");
    turn(state,1);
    const locked = weaveBitmap(state,false).split("\n").slice(-16);
    assert.ok(locked.some((row,y)=>row.slice(0,size-1)!==unfinished[y].slice(0,size-1)));
    assert.equal(securedColumns(size,pattern), size);
    assert.equal(stitchCue(size-1,size,pattern),"motif-lock");
    turn(state,1);
    assert.deepEqual(weaveBitmap(state,false).split("\n").slice(-16).map(row=>row.slice(0,size)), locked.map(row=>row.slice(0,size)));
    turn(state,-1);turn(state,-1);
    assert.deepEqual(weaveBitmap(state,false).split("\n").slice(-16),unfinished);
    assert.equal(stitchCue(size,size-1,pattern),"unwind");
    assert.equal(stitchCue(size-1,size+1,pattern),"motif-lock");
    assert.equal(stitchCue(size,size,pattern),undefined);
    assert.equal(stitchCue(71,72,pattern),"full");
  }
});
