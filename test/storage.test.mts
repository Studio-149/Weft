import { test } from "node:test";
import assert from "node:assert/strict";
import { createDrawingStorage } from "../src/storage.ts";
import { newComposition } from "../src/loom.ts";

test("the legacy drawing migrates to its own palette, and a reset cannot clear another palette", () => {
  const values = new Map<string, string>();
  const legacy = { ...newComposition(), palette: 2, thread: 1, columns: [2, 1, 0] };
  values.set("composition-v1", JSON.stringify(legacy));
  const adapter = createDrawingStorage({ getItem: key => values.get(key) ?? null, setItem: (key, value) => void values.set(key, value) });
  assert.deepEqual(JSON.parse(adapter.read()!), legacy);
  assert.deepEqual(JSON.parse(adapter.readPalette(0)!).columns, []);
  assert.deepEqual(JSON.parse(adapter.readPalette(1)!).columns, []);
  adapter.write(JSON.stringify({ ...newComposition(), palette: 0, columns: [0, 0] }));
  adapter.write(JSON.stringify({ ...newComposition(), palette: 2 }));
  assert.deepEqual(JSON.parse(adapter.readPalette(2)!).columns, []);
  assert.deepEqual(JSON.parse(adapter.readPalette(0)!).columns, [0, 0]);
  assert.deepEqual(JSON.parse(values.get("composition-v1")!), legacy);
  adapter.selectPalette(0);
  assert.deepEqual(JSON.parse(adapter.read()!).columns, [0, 0]);
});

test("rug has a separate blank slot per palette; it cannot overwrite original or a neighboring rug", () => {
  const values = new Map<string,string>();
  const store = createDrawingStorage({ getItem: key => values.get(key) ?? null, setItem: (key,value) => void values.set(key,value) });
  const original = {...newComposition(), columns: [2,0,1]};
  const rug = {...newComposition(), pattern: "rug", columns: [1,1]};
  store.write(JSON.stringify(original));
  assert.deepEqual(JSON.parse(store.readPattern(0,"rug")), {...newComposition(), pattern: "rug"});
  store.write(JSON.stringify(rug)); store.selectPattern(0,"rug");
  assert.deepEqual(JSON.parse(store.read()!), rug);
  assert.deepEqual(JSON.parse(store.readPattern(0,"original")), original);
  assert.deepEqual(JSON.parse(store.readPattern(1,"rug")).columns, []);
  values.set("drawing-v3-rug-0","malformed");
  assert.deepEqual(JSON.parse(store.read()!), {...newComposition(), pattern: "rug"});
  store.selectPattern(0,"original");
  assert.deepEqual(JSON.parse(store.read()!), original);
});

test("all twelve drawing slots are isolated, preserving 0.7 keys and remembering each palette's pattern", () => {
  const values = new Map<string,string>([
    ["drawing-v2-0", JSON.stringify({...newComposition(), thread: 1, columns:[1]})],
    ["drawing-v3-rug-0", JSON.stringify({...newComposition(), pattern:"rug", thread: 2, columns:[2,2]})],
    ["pattern-v3-0","rug"], ["palette-v2","0"],
  ]);
  const store = createDrawingStorage({getItem: key => values.get(key) ?? null, setItem: (key,value) => {values.set(key,value);}});
  const before = [...values];
  assert.deepEqual(JSON.parse(store.read()).columns, [2,2]);
  assert.deepEqual(JSON.parse(store.readPattern(0,"original")).columns, [1]);
  assert.deepEqual(JSON.parse(store.readPattern(0,"patchwork")).columns, []);
  assert.deepEqual([...values], before);
  const patterns = ["original", "rug", "herringbone", "patchwork"] as const;
  const expected = new Map<string, object>();
  for (let palette = 0; palette < 3; palette++) for (const [i,pattern] of patterns.entries()) {
    const drawing = {...newComposition(), palette, thread: palette, columns: Array(palette * 4 + i + 1).fill(i % 3),
      ...(pattern === "original" ? {} : {pattern})};
    expected.set(`${palette}:${pattern}`,drawing);
    store.write(JSON.stringify(drawing));
  }
  for (let palette = 0; palette < 3; palette++) for (const pattern of patterns) {
    assert.deepEqual(JSON.parse(store.readPattern(palette,pattern)),expected.get(`${palette}:${pattern}`));
  }
  store.selectPattern(0,"herringbone"); store.selectPattern(1,"patchwork"); store.selectPalette(1);
  assert.deepEqual(JSON.parse(store.read()),expected.get("1:patchwork"));
  assert.deepEqual(JSON.parse(store.readPalette(0)),expected.get("0:herringbone"));
});
