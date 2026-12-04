import { test } from "node:test";
import assert from "node:assert/strict";
import { runWeft, type ViewState, type WeftRuntime } from "../src/app.ts";
import { newComposition, type Pattern } from "../src/loom.ts";

async function settle() { for (let i = 0; i < 14; i++) await Promise.resolve(); }
type InputHandler = Parameters<WeftRuntime["onInput"]>[0];

function harness(initial: string | null = null) {
  let now = 0, sequence = 0;
  let handler: InputHandler | undefined;
  let stored = initial;
  let writeFails = false;
  let paint: (view: ViewState) => Promise<void> = async () => {};
  const timers = new Map<number, { at: number; callback: () => void }>();
  const frames: ViewState[] = [];
  const writes: string[] = [];
  const errors: string[] = [];
  const runtime: WeftRuntime = {
    read: () => stored,
    write: value => { writes.push(value); if (writeFails) throw new Error("storage unavailable"); stored = value; },
    draw: async view => { frames.push(view); await paint(view); },
    onInput: callback => { handler = callback; return () => { handler = undefined; }; },
    later: (callback, milliseconds) => { const id = ++sequence; timers.set(id, { at: now + milliseconds, callback }); return id; },
    cancel: id => { timers.delete(id); },
    now: () => now,
    report: message => { errors.push(message); },
  };
  return {
    runtime, frames, writes, errors, timers,
    start: () => runWeft(runtime),
    restart: () => { timers.clear(); handler = undefined; runWeft(runtime); },
    blockPaint: (value: typeof paint) => { paint = value; },
    failWrites: (value: boolean) => { writeFails = value; },
    view: () => frames.at(-1)!,
    stored: () => stored,
    listening: () => handler !== undefined,
    input: (event: Parameters<InputHandler>[0]) => handler?.(event),
    press: (key: "ok" | "start" | "back") => handler?.({ key, action: "short" }),
    turn: (delta: 1 | -1) => handler?.({ key: "encoder", action: delta === 1 ? "clockwise" : "counterclockwise", delta }),
    advance: async (milliseconds: number) => {
      const end = now + milliseconds;
      for (;;) {
        const next = [...timers.entries()].sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0];
        if (!next || next[1].at > end) break;
        now = next[1].at; timers.delete(next[0]); next[1].callback(); await settle();
      }
      now = end; await settle();
    },
  };
}

test("rapid input coalesces behind one draw and cannot mutate a sent snapshot", async () => {
  const h = harness();
  let release!: () => void;
  h.blockPaint(() => new Promise(resolve => { release = resolve; }));
  h.start(); h.press("ok"); h.press("ok");
  for (let i = 0; i < 20; i++) h.turn(1);
  assert.equal(h.frames.length, 1);
  assert.equal(h.frames[0].composition.columns.length, 0);
  h.blockPaint(async () => {}); release(); await settle();
  assert.equal(h.frames.length, 2);
  assert.equal(h.view().composition.columns.length, 20);
  assert.equal(h.view().screen, "loom");
});

test("a quiet interval coalesces saves, while animation writes once at deliberate pause", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  for (let i = 0; i < 12; i++) { h.turn(1); await h.advance(50); }
  assert.equal(h.writes.length, 0);
  await h.advance(1000);
  assert.equal(h.writes.length, 1);
  assert.equal(h.view().saveStatus, "saved");
  h.press("start"); await settle(); await h.advance(1600);
  assert.equal(h.writes.length, 1);
  h.press("start"); await settle();
  assert.equal(h.writes.length, 2);
  assert.equal(JSON.parse(h.stored()!).columns.length, 15);
  await h.advance(5000);
  assert.equal(h.writes.length, 2);
});

test("continuous Auto checkpoints before interruption and reopens paused", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.press("start"); await settle(); await h.advance(3999);
  assert.equal(h.writes.length, 0);
  await h.advance(4501);
  assert.equal(h.writes.length, 2);
  assert.equal(h.view().composition.columns.length, 17);
  assert.equal(JSON.parse(h.stored()!).columns.length, 16);
  h.restart(); await settle(); h.press("ok"); h.press("ok"); await settle();
  assert.equal(h.view().automatic, false);
  assert.equal(h.view().composition.columns.length, 16);
  await h.advance(5000);
  assert.equal(h.view().composition.columns.length, 16);
});

test("Auto checkpoint failure retries at the next interval and keeps the open canvas", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.failWrites(true); h.press("start"); await settle(); await h.advance(7000);
  assert.equal(h.writes.length, 1);
  assert.equal(h.view().saveStatus, "failed");
  assert.equal(h.view().composition.columns.length, 14);
  h.failWrites(false); await h.advance(1000);
  assert.equal(h.writes.length, 2);
  assert.equal(h.view().saveStatus, "saved");
  assert.equal(JSON.parse(h.stored()!).columns.length, 16);
});

test("storage failure is visible, retains the piece and does not retry in a loop", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.failWrites(true); h.turn(1); await h.advance(1000);
  assert.equal(h.view().saveStatus, "failed");
  assert.deepEqual(h.view().composition.columns, [0]);
  await h.advance(5000);
  assert.equal(h.writes.length, 1);
  assert.equal(h.errors.length, 1);
  h.failWrites(false); h.press("back"); await settle();
  assert.equal(h.view().saveStatus, "saved");
  assert.deepEqual(JSON.parse(h.stored()!).columns, [0]);
});

test("exit releases timers/listener and a late draw cannot repaint or restart", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  let release!: () => void;
  h.blockPaint(() => new Promise(resolve => { release = resolve; }));
  h.turn(1); h.press("start"); h.press("back"); h.press("back"); h.press("back");
  const count = h.frames.length;
  assert.equal(h.listening(), true);
  await h.advance(0);
  assert.equal(h.listening(), false);
  assert.equal(h.timers.size, 0);
  release(); await settle(); await h.advance(5000);
  assert.equal(h.frames.length, count);
  assert.deepEqual(JSON.parse(h.stored()!).columns, [0]);
});

test("full canvas automatically pauses and no-op boundary actions do not redraw", async () => {
  const state = newComposition(); state.columns = Array(71).fill(0);
  const h = harness(JSON.stringify(state)); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.press("start"); await settle(); await h.advance(1000);
  assert.equal(h.view().composition.columns.length, 72);
  assert.equal(h.view().automatic, false);
  assert.equal(h.timers.size, 0);
  const count = h.frames.length;
  h.press("start"); h.turn(1); await settle();
  assert.equal(h.frames.length, count);
  h.turn(-1); await settle();
  assert.equal(h.view().composition.columns.length, 71);
});

test("automatic weaving waits for slow painting instead of adding hidden overdue columns", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  let release!: () => void;
  h.blockPaint(() => new Promise(resolve => { release = resolve; }));
  h.press("start"); await h.advance(5000);
  assert.equal(h.view().composition.columns.length, 0);
  h.blockPaint(async () => {}); release(); await settle();
  await h.advance(500);
  assert.equal(h.view().composition.columns.length, 1);
});

test("draw failure backs off and sends only the newest queued state", async () => {
  const h = harness(); h.blockPaint(async () => { throw new Error("display unavailable"); });
  h.start(); await settle(); await h.advance(200); h.press("ok"); h.press("ok");
  for (let i = 0; i < 12; i++) h.turn(1);
  assert.equal(h.frames.length, 1);
  await h.advance(799); assert.equal(h.frames.length, 1);
  h.blockPaint(async () => {}); await h.advance(1);
  assert.equal(h.frames.length, 2);
  assert.equal(h.view().composition.columns.length, 12);
  assert.equal(h.errors.length, 1);
});

test("the idle menu retries once per second until the display acknowledges it", async () => {
  const h = harness();
  h.blockPaint(async () => { throw new Error("display unavailable"); });
  h.start(); await settle();
  await h.advance(2999);
  assert.equal(h.frames.length, 3);
  assert.equal(h.errors.length, 1);
  assert.equal(h.timers.size, 1);

  h.blockPaint(async () => {});
  await h.advance(1);
  assert.equal(h.frames.length, 4);
  assert.deepEqual(h.view(), h.frames[0]);
  assert.equal(h.timers.size, 0);
});

test("automatic weaving holds its place through display failures and Back cancels the retry", async () => {
  const h = harness();
  h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.blockPaint(async () => { throw new Error("display unavailable"); });
  h.press("start"); await settle();
  await h.advance(3500);
  assert.ok(h.frames.every(view => view.composition.columns.length === 0));
  assert.equal(h.writes.length, 0);
  assert.equal(h.errors.length, 1);

  h.press("back"); h.press("back"); h.press("back");
  const drawsBeforeExit = h.frames.length;
  await h.advance(5000);
  assert.equal(h.listening(), false);
  assert.equal(h.timers.size, 0);
  assert.equal(h.frames.length, drawsBeforeExit);
});

test("an unreadable save survives palette browsing and exit without being overwritten", async () => {
  const h = harness("previous inaccessible composition");
  h.runtime.readPalette = h.runtime.read = () => { throw new Error("unavailable"); };
  h.start(); await settle();
  assert.equal(h.view().saveStatus, "unavailable");
  h.turn(1); await h.advance(5000);
  assert.equal(h.view().saveStatus, "unavailable");
  assert.equal(h.writes.length, 0);
  h.press("back"); await h.advance(0);
  assert.equal(h.writes.length, 0);
  assert.equal(h.stored(), "previous inaccessible composition");
  assert.equal(h.listening(), false);
});

test("the explicit New weave action can recover from a read failure", async () => {
  const h = harness("previous inaccessible composition");
  h.runtime.readPalette = h.runtime.read = () => { throw new Error("unavailable"); };
  h.start(); await settle(); h.turn(1); await settle();
  h.press("ok"); h.press("ok"); await settle(); assert.equal(h.view().screen, "confirm");
  h.press("ok"); await h.advance(1000);
  assert.equal(h.view().screen, "loom");
  assert.equal(h.view().saveStatus, "saved");
  assert.equal(JSON.parse(h.stored()!).palette, 1);
  assert.deepEqual(JSON.parse(h.stored()!).columns, []);
});

test("failed Back retries keep the only unsaved copy open until a save succeeds", async () => {
  const h = harness(); h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.failWrites(true); h.turn(1); await h.advance(1000);
  h.press("back"); await settle(); h.press("back"); await h.advance(0);
  assert.equal(h.listening(), true);
  assert.equal(h.view().screen, "options");
  assert.equal(h.view().saveStatus, "failed");
  assert.deepEqual(h.view().composition.columns, [0]);
  const attempts = h.writes.length;
  await h.advance(5000);
  assert.equal(h.writes.length, attempts);
  assert.equal(h.errors.length, 1);
  h.failWrites(false); h.press("back"); h.press("back"); await h.advance(0);
  assert.equal(h.listening(), false);
  assert.deepEqual(JSON.parse(h.stored()!).columns, [0]);
});

test("ordinary buttons respond once on short, and manual input immediately pauses auto", async () => {
  const h = harness(); h.start(); await settle();
  h.input({ key: "ok", action: "press" }); h.input({ key: "ok", action: "release" });
  assert.equal(h.view().screen, "menu");
  h.press("ok"); h.press("ok"); await settle(); h.press("start"); await settle(); await h.advance(500);
  h.turn(-1); await settle();
  assert.equal(h.view().automatic, false);
  assert.equal(h.view().composition.columns.length, 0);
  await h.advance(1500);
  assert.equal(h.view().composition.columns.length, 0);
});

test("New Drawing is explicit, Back cancels, and failed replacement keeps the old drawing", async () => {
  const state = newComposition(); state.columns = [0, 1, 2]; state.palette = 2;
  const h = harness(JSON.stringify(state)); h.start(); await settle();
  h.press("ok"); h.press("ok"); h.press("back"); h.turn(1); h.press("ok"); await settle();
  assert.equal(h.view().screen, "confirm");
  h.press("start"); await settle();
  assert.equal(h.writes.length, 0);
  h.press("back"); await settle();
  assert.deepEqual(h.view().composition.columns, [0, 1, 2]);
  h.press("ok"); await settle();
  h.failWrites(true); h.press("ok"); await settle();
  assert.equal(h.view().clearFailed, true);
  assert.deepEqual(JSON.parse(h.stored()!).columns, [0, 1, 2]);
  h.failWrites(false); h.press("ok"); await settle();
  assert.equal(h.view().screen, "loom");
  assert.deepEqual(JSON.parse(h.stored()!).columns, []);
  assert.equal(JSON.parse(h.stored()!).palette, 2);
});

test("sound is off by default, rate-limited when enabled, and plays once per visible Auto stitch", async () => {
  const muted = harness(); const cues: string[] = [];
  muted.runtime.play = async cue => { cues.push(cue); };
  muted.start(); await settle(); muted.press("ok"); muted.press("ok"); muted.turn(1); await settle();
  muted.press("start"); await muted.advance(1500);
  assert.deepEqual(cues, []);
  const h = harness();
  h.runtime.play = muted.runtime.play;
  h.runtime.readSound = () => true;
  h.start(); await settle(); h.press("ok"); h.press("ok");
  h.press("ok"); h.turn(1); await h.advance(100); h.turn(1); h.turn(1); await settle();
  h.press("start"); await settle(); await h.advance(1500);
  assert.deepEqual(cues, ["colour", "draw", ...Array(3).fill("auto")]);
  await h.advance(1000);
  assert.deepEqual(cues, ["colour", "draw", ...Array(5).fill("auto")]);
  h.press("start"); await h.advance(3000);
  assert.deepEqual(cues, ["colour", "draw", ...Array(5).fill("auto")]);
});

test("Auto waits for its drawing to become visible and cancels the unsent cue when paused", async () => {
  const h = harness(); const cues: string[] = [];
  h.runtime.play = async cue => { cues.push(cue); };
  h.runtime.readSound = () => true;
  h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  let resolve!: () => void;
  h.blockPaint(async view => {
    if (view.composition.columns.length > 0) await new Promise<void>(r => { resolve = r; });
  });
  h.press("start"); await settle(); await h.advance(500);
  assert.equal(h.view().composition.columns.length, 1);
  assert.deepEqual(cues, []);
  h.press("start");
  h.blockPaint(async () => {});
  resolve(); await settle(); await h.advance(1200);
  assert.deepEqual(cues, []);
});

test("Auto plays the distinct full cue only after its last frame is acknowledged", async () => {
  const h = harness(JSON.stringify({...newComposition(), columns: Array(71).fill(0)}));
  const cues: string[] = [];
  h.runtime.play = async cue => { cues.push(cue); };
  h.runtime.readSound = () => true;
  h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  let resolve!: () => void;
  h.blockPaint(async view => {
    if (view.composition.columns.length === 72) await new Promise<void>(r => { resolve = r; });
  });
  h.press("start"); await settle(); await h.advance(500);
  assert.equal(h.view().composition.columns.length, 72);
  assert.equal(h.view().automatic, false);
  assert.deepEqual(cues, []);
  h.blockPaint(async () => {});
  resolve(); await settle(); await h.advance(1600);
  assert.deepEqual(cues, ["full"]);
});

test("Auto substitutes one brighter clack exactly when the crossing ribbon changes colour", async () => {
  const h = harness(JSON.stringify({...newComposition(), columns: Array(11).fill(0)}));
  const cues: [number, string][] = [];
  h.runtime.play = async cue => { cues.push([h.view().composition.columns.length, cue]); };
  h.runtime.readSound = () => true;
  h.start(); await settle(); h.press("ok"); h.press("ok"); await settle();
  h.press("start"); await settle(); await h.advance(2000);
  assert.deepEqual(cues, [[12, "auto"], [13, "auto-accent"], [14, "auto"], [15, "auto"]]);
  h.press("start"); await settle(); await h.advance(1000);
  assert.equal(cues.length, 4);
  h.press("start"); await settle(); await h.advance(5000);
  assert.deepEqual(cues.slice(4).filter(([, cue]) => cue === "auto-accent"), [[25, "auto-accent"]]);
  assert.equal(cues.length, 14);
});

test("Pattern preview can be cancelled, and opening Diamond Rug restores its own history", async () => {
  const original = {...newComposition(), columns: [1,2,1]};
  const h = harness(JSON.stringify(original)); let rug: string | null = null;
  let attached: Pattern = "original";
  const latch = h.runtime.write;
  h.runtime.write = value => { if (JSON.parse(value).pattern === "rug") rug=value; else latch(value); };
  h.runtime.readPattern = (_palette, pattern) => pattern === "rug" ? rug : h.stored();
  h.runtime.selectPattern = (_palette, pattern) => { attached=pattern; };
  h.start(); await settle(); h.press("ok"); h.press("ok"); h.press("back"); h.turn(-1); h.press("ok"); h.turn(1); await settle();
  assert.equal(h.view().patternPreview,"rug");
  h.press("back"); await settle();
  assert.equal(h.view().screen,"options");
  assert.equal(attached,"original");
  h.press("ok"); h.turn(1); h.press("ok"); await settle();
  assert.equal(h.view().composition.pattern,"rug");
  assert.deepEqual(h.view().composition.columns,[]);
  h.turn(1); await h.advance(1100);
  assert.deepEqual(JSON.parse(h.stored()!),original);
  h.press("back"); h.turn(-1); h.press("ok"); h.turn(-1); h.press("ok"); await settle();
  assert.deepEqual(h.view().composition,original);
  h.press("back"); h.turn(-1); h.press("ok"); h.turn(1); h.press("ok"); await settle();
  assert.deepEqual(h.view().composition.columns,[0]);
  assert.equal(attached,"rug");
});

test("Palette then Pattern supports both buttons, wraps both ways and doesn't write when browsing", async () => {
  const h = harness();
  const selections: string[] = [];
  h.runtime.selectPattern = (palette, pattern) => selections.push(`${palette}:${pattern}`);
  h.start(); await settle(); h.turn(1); h.press("start"); await settle();
  assert.equal(h.view().screen, "pattern");
  assert.equal(h.view().patternPreview, "original");
  assert.equal(h.view().composition.palette, 1);
  h.turn(-1); await settle(); assert.equal(h.view().patternPreview, "patchwork");
  h.press("back"); await settle();
  assert.equal(h.view().screen, "menu");
  assert.deepEqual(selections, []);
  assert.deepEqual(h.writes, []);
  h.press("ok"); h.turn(1); h.turn(1); await settle();
  assert.equal(h.view().patternPreview, "herringbone");
  h.press("start"); await settle();
  assert.equal(h.view().screen, "loom");
  assert.equal(h.view().composition.pattern, "herringbone");
  assert.deepEqual(selections, ["1:herringbone"]);
  assert.deepEqual(h.writes, []);
});

test("An unread selected pattern can be cancelled or explicitly replaced without targeting other patterns", async () => {
  const h = harness(JSON.stringify({...newComposition(), columns: [2]}));
  h.runtime.readPattern = () => { throw new Error("unavailable"); };
  h.start(); h.press("ok"); h.turn(-1); h.press("ok"); await settle();
  assert.equal(h.view().recovering, true);
  assert.equal(h.view().patternPreview, "patchwork");
  h.press("back"); await settle(); assert.equal(h.view().screen, "pattern");
  assert.deepEqual(h.writes, []);
  h.press("ok"); h.press("ok"); await settle();
  assert.deepEqual(JSON.parse(h.stored()!), {...newComposition(), pattern: "patchwork"});
});

test("manual lock and unwind sound only after the actual displayed Herringbone frame", async () => {
  const h = harness(JSON.stringify({...newComposition(),pattern:"herringbone",columns:Array(6).fill(0)}));
  const cues: [number,string][] = [];
  h.runtime.play = async cue => { cues.push([h.view().composition.columns.length,cue]); };
  h.runtime.readSound = () => true;
  h.start(); h.press("ok"); h.press("ok"); await h.advance(100);
  assert.deepEqual(cues, []);
  h.turn(1); await h.advance(120);
  let release!: () => void;
  h.blockPaint(async view => {
    if (view.composition.columns.length === 8) await new Promise<void>(resolve => { release = resolve; });
  });
  h.turn(1); await h.advance(120);
  assert.deepEqual(cues, [[7,"thread"]]);
  h.blockPaint(async()=>{}); release(); await h.advance(120);
  assert.deepEqual(cues, [[7,"thread"],[8,"motif-lock"]]);
  h.turn(-1); await h.advance(130);
  assert.deepEqual(cues, [[7,"thread"],[8,"motif-lock"],[7,"unwind"]]);
});

test("Auto pauses without a delayed dense cue, then resumes on the visible Patchwork lock", async () => {
  const h = harness(JSON.stringify({...newComposition(),pattern:"patchwork",columns:Array(7).fill(0)}));
  const cues: [number,string][] = [];
  h.runtime.play = async cue => { cues.push([h.view().composition.columns.length,cue]); };
  h.runtime.readSound = () => true;
  h.start(); h.press("ok"); h.press("ok"); await settle();
  let release!: () => void;
  h.blockPaint(async view => {
    if (view.composition.columns.length === 8) await new Promise<void>(resolve => { release = resolve; });
  });
  h.press("start"); await settle(); await h.advance(500);
  h.press("start");
  h.blockPaint(async()=>{}); release(); await h.advance(1100);
  assert.deepEqual(cues, []);
  h.press("start"); await settle(); await h.advance(1000);
  assert.deepEqual(cues, [[9,"motif-lock"],[10,"thread"]]);
  h.press("back"); await h.advance(1600);
  assert.equal(cues.length,2);
});
