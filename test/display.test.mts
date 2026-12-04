import { test } from "node:test";
import assert from "node:assert/strict";
import { createPresenter } from "../src/display.ts";
import { frame } from "../src/view.ts";
import { newComposition, nextThread, turn, PALETTES } from "../src/loom.ts";
import { weaveBitmap } from "../src/weave.ts";
import type { ViewState } from "../src/app.ts";

test("acknowledged frames send only changed elements and never repeat an identical draw", async () => {
  const sent: ReturnType<typeof frame>[] = [];
  const present = createPresenter(async elements => { sent.push(elements); });
  const view: ViewState = { composition: newComposition(), screen: "loom", automatic: false, saveStatus: "saved" };
  await present(view); await present(view);
  assert.equal(sent.length, 1);
  view.automatic = true; await present(view);
  assert.equal(sent.length, 2);
  assert.deepEqual(sent[1].map(e => e.id), ["back-status"]);
  assert.ok(sent[0].length > sent[1].length);
});

test("a failed draw does not acknowledge or suppress the next identical update", async () => {
  let calls = 0;
  const sent: ReturnType<typeof frame>[] = [];
  const present = createPresenter(async elements => {
    sent.push(elements);
    if (++calls === 1) throw new Error("display unavailable");
  });
  const view: ViewState = { composition: newComposition(), screen: "menu", automatic: false, saveStatus: "saved" };
  await assert.rejects(present(view));
  await present(view);
  assert.deepEqual(sent[1], sent[0]);
  await present(view);
  assert.equal(sent.length, 2);
});

test("undo restores the actual display after a draw landed but its acknowledgement was lost", async () => {
  const device = new Map<string, ReturnType<typeof frame>[number]>();
  let dropReply = false;
  const present = createPresenter(async elements => {
    for (const element of elements) device.set(element.id, element);
    if (dropReply) throw new Error("reply lost");
  });
  const view: ViewState = { composition: newComposition(), screen: "loom", automatic: false, saveStatus: "saved" };
  await present(view);
  const emptyFrame = new Map(device);
  turn(view.composition, 1);
  dropReply = true;
  await assert.rejects(present(view), /reply lost/);
  assert.notDeepEqual(device, emptyFrame);

  turn(view.composition, -1);
  dropReply = false;
  await present(view);
  assert.deepEqual(device, emptyFrame);
});

test("every mode keeps the same element IDs and types, including visible unsaved feedback", () => {
  const state = newComposition();
  const identity = frame(state, "menu", false).map(e => `${e.id}:${e.type}`);
  for (let palette = 0; palette < PALETTES.length; palette++) {
    state.palette = palette;
    for (const screen of ["menu", "loom"] as const) {
      for (const status of ["saved", "pending", "failed", "unavailable"] as const) {
        const elements = frame(state, screen, false, status);
        assert.deepEqual(elements.map(e => `${e.id}:${e.type}`), identity);
        if (status === "failed") assert.ok(elements.some(e => e.type === "text" && e.text.includes("UNSAVED")));
        if (status === "unavailable") assert.ok(elements.some(e => e.type === "text" && e.text.includes("LOAD FAILED")));
      }
    }
  }
});

test("changing the next thread preserves every already-woven pixel", () => {
  const state = newComposition();
  for (let i = 0; i < 40; i++) { if (i % 7 === 0) nextThread(state); turn(state, 1); }
  for (let palette = 0; palette < PALETTES.length; palette++) {
    state.palette = palette;
    const before = weaveBitmap(state, false).split("\n").slice(-16);
    nextThread(state);
    const after = weaveBitmap(state, false).split("\n").slice(-16);
    for (let row = 0; row < 16; row++) assert.equal(after[row].slice(0, 40), before[row].slice(0, 40));
  }
});
