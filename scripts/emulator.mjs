#!/usr/bin/env node
// Linux/headless development over the pinned official emulator and device APIs.
// The upstream firmware, desktop trust flow and access guards stay unchanged.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, mkdtemp, rm, realpath } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const [command, ...extra] = process.argv.slice(2);
if (command === '--help' || command === '-h') {
  console.log('Usage: node scripts/emulator.mjs smoke | serve');
  console.log('Use WEFT_EMULATOR_DIR for an existing pinned checkout; see docs/DEVELOPMENT.md.');
  process.exit(0);
}
if (!['serve', 'smoke'].includes(command) || extra.length) {
  console.error('Usage: node scripts/emulator.mjs smoke | serve');
  process.exit(2);
}
const pins = JSON.parse(await readFile(new URL('./versions.json', import.meta.url), 'utf8'));
assert.equal(Number(process.versions.node.split('.')[0]), pins.nodeMajor, 'Use Node 24 (see .nvmrc).');
const appDir = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const toolsDir = resolve(process.env.WEFT_TOOLS_DIR || join(homedir(), '.cache/studio149-weft'));
const emulatorDir = await realpath(resolve(process.env.WEFT_EMULATOR_DIR || join(toolsDir, 'emulator')))
  .catch(() => { throw new Error('Emulator checkout missing. Run bash scripts/dev-setup.sh with the same WEFT_* variables.'); });
function requireOutsideApp(directory) {
  const path = relative(appDir, directory);
  assert(path && (path === '..' || path.startsWith(`..${sep}`)), 'Keep the emulator and its state outside the app repository.');
}
requireOutsideApp(emulatorDir);
requireOutsideApp(toolsDir);
const revision = spawnSync('git', ['-C', emulatorDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' });
assert(revision.status === 0 && revision.stdout.trim() === pins.emulatorRevision,
  'Emulator revision differs from scripts/versions.json. Use a fresh WEFT_TOOLS_DIR or the correct WEFT_EMULATOR_DIR.');
assert.equal(spawnSync('git', ['-C', emulatorDir, 'diff', '--quiet', 'HEAD', '--']).status, 0,
  'The pinned emulator has tracked local changes. Use a clean checkout.');
const moduleAt = file => import(pathToFileURL(join(emulatorDir, 'packages/server', file)));
const { startServer } = await moduleAt('server.mjs');
const stop = new AbortController();
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.once(signal, () => stop.abort());

async function getText(base, path, method = 'GET', requestBody) {
  const response = await fetch(`${base}${path}`, {
    method,
    body: requestBody,
    signal: AbortSignal.any([stop.signal, AbortSignal.timeout(10000)]),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`${method} ${path}: HTTP ${response.status}: ${body}`);
  return body;
}
const wait = milliseconds => delay(milliseconds, undefined, { signal: stop.signal });

if (command === 'serve') {
  const port = Number(process.env.WEFT_PORT || 24681);
  assert(Number.isInteger(port) && port >= 0 && port <= 65535, 'WEFT_PORT must be 0–65535; 0 chooses an available port.');
  const dataDir = join(toolsDir, 'state');
  await mkdir(dataDir, { recursive: true });
  requireOutsideApp(await realpath(dataDir));
  const server = await startServer({ dataDir, port, firmware: pins.firmware, allowLocal: [], signal: stop.signal, log: console.log });
  console.log(`Ready: ${server.url}; firmware ${server.firmware.name}; API ${server.apiVersion}`);
  console.log(`Local device view: ${server.url}/emulator`);
  console.log('This address is loopback inside the environment. Use npm run smoke for portable PNG review.');
  console.log('Press Ctrl+C to stop this server. Persistent development state stays in the external cache.');
  try {
    if (!stop.signal.aborted) await new Promise(resolve => stop.signal.addEventListener('abort', resolve, { once: true }));
  } finally {
    await server.stop();
  }
} else {
  const outputDir = join(appDir, '.busy-artifacts');
  await mkdir(outputDir, { recursive: true });
  const commandLog = [];
  const report = {
    checkedAt: new Date().toISOString(),
    node: process.versions.node,
    ...pins,
    installedVersions: {},
    checks: [],
    screenshots: {},
    savedCompositions: {},
    outcomes: {},
    passed: false,
  };
  const cli = join(appDir, 'node_modules/@busy-app/cli/dist/index.js');
  const { SCREENS, encodeScreenPng, encodeScaledScreenPng } = await moduleAt('capture/png.mjs');
  const { checkCatalogPng } = await moduleAt('capture/catalog-png.mjs');
  const { barLog } = await moduleAt('cli/system.mjs');
  const { runOutcome } = await moduleAt('cli/app-log.mjs');
  const dataDir = await mkdtemp(join(tmpdir(), 'studio149-weft-smoke-'));
  let server;
  let manifest;
  const audioEnd = new AbortController();
  const audioEvents = [];
  let audioRead;
  let since;

  async function runNode(args) {
    stop.signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      commandLog.push(`$ node ${args.join(' ')}\n`);
      const child = spawn(process.execPath, args, { cwd: appDir, stdio: ['ignore', 'pipe', 'pipe'], signal: stop.signal });
      let hardTimeout;
      const timeout = setTimeout(() => {
        child.kill('SIGTERM');
        hardTimeout = setTimeout(() => child.kill('SIGKILL'), 5000);
      }, 120000);
      const clearTimers = () => { clearTimeout(timeout); clearTimeout(hardTimeout); };
      for (const [stream, output] of [[child.stdout, process.stdout], [child.stderr, process.stderr]]) {
        stream.on('data', chunk => { commandLog.push(chunk.toString()); output.write(chunk); });
      }
      child.on('error', error => { clearTimers(); reject(error); });
      child.on('close', (code, signal) => {
        clearTimers();
        code === 0 ? resolve() : reject(new Error(`Command failed (${signal || code}): node ${args.join(' ')}`));
      });
    });
  }
  function check(name, condition) {
    report.checks.push({ name, passed: Boolean(condition) });
    assert(condition, name);
  }
  async function readFrames() {
    const frames = {};
    for (const [name, screen] of Object.entries(SCREENS)) {
      frames[name] = Buffer.from(await getText(server.url, `/api/screen?display=${screen.display}`), 'base64');
      assert.equal(frames[name].length, screen.frameBytes, `${name}: unexpected native frame size`);
    }
    return frames;
  }
  async function capture(stage, stable = true) {
    // Paused evidence is captured after the one-second idle save and its UI
    // acknowledgement. The explicit automatic-weaving frame is the exception.
    if (stable) await wait(1250);
    const frames = await readFrames();
    report.screenshots[stage] = {};
    for (const [name, screen] of Object.entries(SCREENS)) {
      const png = encodeScreenPng(name, frames[name]);
      const catalog = checkCatalogPng(png, name);
      const file = `${stage}-${name}.png`;
      await writeFile(join(outputDir, file), png);
      await writeFile(join(outputDir, `${stage}-${name}@8x.png`), encodeScaledScreenPng(name, frames[name], 8));
      report.screenshots[stage][name] = {
        file, width: screen.width, height: screen.height, bytes: png.length,
        sha256: createHash('sha256').update(png).digest('hex'), catalog,
      };
      assert.equal(catalog.verdict, 'pass', `${file}: native PNG failed the pinned emulator's catalog checker`);
    }
    return frames;
  }
  async function press(key, times = 1) {
    // Upstream's recorded quick-wheel check uses 120 ms detents. Separate each
    // click so this smoke checks its effect, without treating HTTP 200 as proof
    // that the native app consumed it. Exact composition assertions follow.
    const gap = key === 'up' || key === 'down' ? 120 : 60;
    for (let count = 0; count < times; count++) {
      await getText(server.url, `/api/input?key=${key}`, 'POST');
      await wait(gap);
    }
    await wait(180);
  }
  async function seesFront(expected, stage) {
    // Firmware drawing is asynchronous. Judge the final frame, not HTTP input acknowledgement.
    const deadline = Date.now() + 2300;
    do {
      if ((await readFrames()).front.equals(expected)) return true;
      await wait(100);
    } while (Date.now() < deadline);
    await capture(stage, false);
    return false;
  }
  async function savedComposition(stage, palette = 0) {
    // Read our app's persisted state through the ordinary device storage API,
    // as the official emulator's app-storage tests do. This changes no state.
    const path = `/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`;
    const stored = JSON.parse(await getText(server.url, `/api/storage/read?path=${encodeURIComponent(path)}`));
    const raw = stored.data?.[`drawing-v2-${palette}`];
    assert.equal(typeof raw, 'string', `${stage}: the composition was not persisted`);
    const composition = JSON.parse(raw);
    report.savedCompositions[stage] = composition;
    return composition;
  }
  function hasComposition(composition, columns, thread, palette = 0) {
    return composition.version === 1 && composition.palette === palette && composition.thread === thread
      && Array.isArray(composition.columns) && composition.columns.length === columns.length
      && composition.columns.every((value, index) => value === columns[index]);
  }
  async function outcome(stage, exited = false) {
    const logs = await barLog(server.port);
    if (!logs.lines) throw new Error(`Cannot read emulator logs: ${logs.failed || logs.blocked}`);
    const result = runOutcome(logs.lines, manifest.id, since);
    report.outcomes[stage] = result;
    check(`${stage}: app ${exited ? 'exited cleanly' : 'is running cleanly'}`,
      result.launched && Boolean(result.exited) === exited && !result.crashed && result.errors.length === 0);
  }
  try {
    manifest = JSON.parse(await readFile(join(appDir, 'src/appmeta/manifest.json'), 'utf8'));
    report.appId = manifest.id;
    report.appVersion = manifest.version;
    assert.equal(manifest.id, 'dev.studio149.weft', 'This interaction check is for Weft.');
    for (const [name, expected] of Object.entries({ '@busy-app/cli': pins.cli, '@busy-app/busy-lib': pins.busyLib, typescript: pins.typescript, vite: pins.vite })) {
      const pkg = JSON.parse(await readFile(join(appDir, 'node_modules', name, 'package.json'), 'utf8'));
      assert.equal(pkg.version, expected, `${name}: installed version differs from the toolchain pin; run setup.`);
      report.installedVersions[name] = pkg.version;
    }
    await runNode([join(appDir, 'node_modules/typescript/bin/tsc'), '--noEmit']);
    await runNode([cli, 'build']);
    const packageFile = join('dist', `${manifest.id}.tgz`);
    const archive = await readFile(join(appDir, packageFile));
    report.package = { file: packageFile, bytes: archive.length, sha256: createHash('sha256').update(archive).digest('hex') };
    server = await startServer({ dataDir, port: 0, firmware: pins.firmware, allowLocal: [], signal: stop.signal, log: line => commandLog.push(`[emulator] ${line}\n`) });
    const api = JSON.parse(await getText(server.url, '/api/version'));
    assert.equal(api.api_semver, pins.apiVersion, 'Unexpected firmware API version.');
    report.apiReported = api.api_semver;
    report.deviceStatus = JSON.parse(await getText(server.url, '/api/status'));
    const address = new URL(server.url).host;
    await runNode([cli, 'app', 'install', '--addr', address]);
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]);
    await wait(1250);
    const settingsQuery = `/api/apps/settings?app_id=${manifest.id}`;
    const settings = JSON.parse(await getText(server.url, settingsQuery));
    check('App exposes native Setup with drawing sound off by default', settings.values?.drawing_sound === false);
    await outcome('launch');

    const menu = await capture('01-menu');
    const paletteMenu = await readFrames();
    await press('up');
    await wait(1250);
    const nextPalette = await readFrames();
    check('Clockwise wheel changes the palette menu', !paletteMenu.back.equals(nextPalette.back));
    await press('down');
    await wait(1250);
    check('Counterclockwise wheel restores the previous menu selection', paletteMenu.back.equals((await readFrames()).back));
    const beforePreview = await getText(server.url, `/api/storage/read?path=${encodeURIComponent(`/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`)}`);
    await press('ok');
    const originalPreview = await capture('24-original-preview', false);
    check('Choosing a palette opens the split pattern card, not a canvas', !originalPreview.front.equals(menu.front));
    await press('back');
    check('Back from the first pattern picker returns to the palette without creating a save',
      menu.front.equals((await readFrames()).front)
      && beforePreview === await getText(server.url, `/api/storage/read?path=${encodeURIComponent(`/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`)}`));
    await press('start'); await press('start');
    const empty = await capture('02-empty-loom');
    check('OK opens the loom', !menu.back.equals(empty.back));

    await press('up', 12);
    const woven = await capture('03-weave');
    check('Clockwise wheel draws visible weave', !empty.front.equals(woven.front));
    check('Twelve clockwise detents persist exactly twelve first-thread columns',
      hasComposition(await savedComposition('after-twelve'), Array(12).fill(0), 0));
    await press('ok');
    check('OK changes the selected thread', !woven.back.equals((await readFrames()).back));
    await press('up', 8);
    const secondThread = await capture('04-second-thread');
    check('Weaving with the next thread changes the canvas', !woven.front.equals(secondThread.front));
    check('Eight further detents persist exactly twenty columns with the selected thread',
      hasComposition(await savedComposition('after-twenty'), [...Array(12).fill(0), ...Array(8).fill(1)], 1));
    await press('down', 3);
    const undone = await capture('05-undo');
    check('Counterclockwise wheel removes visible weave', !secondThread.front.equals(undone.front));
    check('Three counterclockwise detents persist exactly seventeen columns',
      hasComposition(await savedComposition('after-undo'), [...Array(12).fill(0), ...Array(5).fill(1)], 1));

    await press('start');
    await wait(1200);
    const auto = await capture('06-auto', false);
    check('Start enables automatic weaving', !undone.front.equals(auto.front));
    await press('start');
    const paused = await capture('07-paused');
    await wait(1100);
    const stillPaused = await readFrames();
    check('Start pauses automatic weaving', paused.front.equals(stillPaused.front) && paused.back.equals(stillPaused.back));
    const savedPaused = await savedComposition('paused');
    check('Automatic weaving saves additional columns using the current thread',
      Array.isArray(savedPaused.columns) && savedPaused.columns.length > 17 && savedPaused.columns.length <= 72
      && hasComposition(savedPaused, [...Array(12).fill(0), ...Array(savedPaused.columns.length - 12).fill(1)], 1));
    await press('back');
    const returnMenu = await capture('08-return-menu');
    check('Back opens drawing options', !paused.back.equals(returnMenu.back));
    await outcome('back-to-menu');
    await press('back');
    await press('back');
    await wait(350);
    await outcome('back-exit', true);

    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]);
    await wait(900);
    await outcome('relaunch');
    await press('ok'); await press('ok');
    const restored = await capture('09-restored');
    check('Relaunch restores the saved canvas and thread', paused.front.equals(restored.front) && paused.back.equals(restored.back));
    await wait(1100);
    check('Restored weaving stays paused', restored.front.equals((await readFrames()).front));

    // A real wheel movement takes control from automatic weaving. Use a frame
    // and saved-state observation after the detent instead of assuming exactly
    // how many 500 ms ticks occurred while this host was scheduling requests.
    await press('start');
    await wait(650);
    await press('down');
    const manual = await capture('10-manual-takeover');
    const savedManual = await savedComposition('manual-takeover');
    await wait(1100);
    const manualLater = await readFrames();
    check('A manual wheel detent pauses automatic weaving',
      manual.front.equals(manualLater.front) && manual.back.equals(manualLater.back));
    check('Manual takeover preserves the existing thread history',
      savedManual.columns.length >= savedPaused.columns.length - 1 && savedManual.columns.length < 48
      && hasComposition(savedManual, [...Array(12).fill(0), ...Array(savedManual.columns.length - 12).fill(1)], 1));

    // Make a three-thread composition entirely with input events. It supplies
    // both the boundary checks and honest native catalog screenshot choices.
    await press('ok');
    await press('up', 12);
    const threeThreads = await capture('11-three-threads');
    const mixedColumns = [...savedManual.columns, ...Array(12).fill(2)];
    check('The third thread adds its own columns without recolouring earlier ones',
      hasComposition(await savedComposition('three-threads'), mixedColumns, 2)
      && !manual.front.equals(threeThreads.front));
    await press('ok');
    await press('up', 12);
    await press('ok');
    await press('up', 12);
    await press('ok');
    const finalRun = 71 - mixedColumns.length - 24;
    assert(finalRun > 0, 'Unexpected automatic growth before boundary test');
    await press('up', finalRun);
    const nearFullColumns = [...mixedColumns, ...Array(12).fill(0), ...Array(12).fill(1), ...Array(finalRun).fill(2)];
    await capture('12-nearly-full');
    check('Consecutive 120 ms detents reach exactly 71 columns with their full history',
      hasComposition(await savedComposition('nearly-full'), nearFullColumns, 2));
    await press('start');
    await wait(1000);
    const full = await capture('13-full-kilim');
    const fullColumns = [...nearFullColumns, 2];
    check('Automatic weaving fills the final column without exceeding 72',
      hasComposition(await savedComposition('full-kilim'), fullColumns, 2));
    await wait(1100);
    const fullLater = await readFrames();
    check('A full canvas automatically pauses and keeps both displays stable',
      full.front.equals(fullLater.front) && full.back.equals(fullLater.back));
    await press('up', 4);
    await press('start');
    await wait(1250);
    const fullNoOp = await readFrames();
    check('Clockwise turns and Start at full preserve the completed composition',
      full.front.equals(fullNoOp.front) && full.back.equals(fullNoOp.back)
      && hasComposition(await savedComposition('full-no-op'), fullColumns, 2));

    await press('down');
    await wait(1250);
    check('Unwinding a full canvas removes exactly its latest column',
      hasComposition(await savedComposition('full-unwind'), nearFullColumns, 2));
    await press('start');
    await wait(1000);
    const resumed = await capture('14-full-resumed');
    check('Automatic weaving can resume after unwinding and stop at full again',
      full.front.equals(resumed.front) && full.back.equals(resumed.back)
      && hasComposition(await savedComposition('full-resumed'), fullColumns, 2));

    await press('back'); await press('back'); await press('up');
    const afterHours = await capture('15-after-hours-picker');
    check('After Hours has a different colourful picker card', !afterHours.front.equals(menu.front));
    await press('ok'); await press('ok'); await press('ok'); await press('up', 6); await wait(1250);
    check('After Hours begins empty and keeps a separate history',
      hasComposition(await savedComposition('after-hours', 1), Array(6).fill(1), 1, 1));
    await press('back'); await press('back'); await press('up');
    const seaGlass = await capture('16-sea-glass-picker');
    check('Sea Glass has a third colourful picker card', !seaGlass.front.equals(afterHours.front));
    await press('ok'); await press('ok'); await press('up', 4); await wait(1250);
    check('Sea Glass starts with its own empty canvas and storage',
      hasComposition(await savedComposition('sea-glass', 2), Array(4).fill(0), 0, 2));
    await press('back'); await press('back'); await press('up'); await press('ok'); await press('ok');
    check('Coming back to Kilim restores the original full drawing',
      hasComposition(await savedComposition('kilim-reopened'), fullColumns, 2)
      && full.front.equals((await readFrames()).front));

    await press('back'); await press('up'); await press('ok');
    await capture('19-clear-confirm', false);
    await press('back');
    check('Back cancels Start Fresh without replacing the saved composition',
      hasComposition(await savedComposition('clear-cancelled'), fullColumns, 2));
    await press('down'); await press('ok');
    await press('down', 75);
    const unwound = await capture('17-empty-boundary');
    await press('down', 2);
    await wait(1250);
    const emptyNoOp = await readFrames();
    check('Unwinding clamps at zero and further reverse detents leave it unchanged',
      hasComposition(await savedComposition('empty-boundary'), [], 2)
      && unwound.front.equals(emptyNoOp.front) && unwound.back.equals(emptyNoOp.back));
    await press('back');
    await press('back');
    await press('back');
    await wait(350);
    await outcome('restored-back-exit', true);

    // Corruption recovery uses only this disposable emulator and Weft's own
    // file while the app is stopped. No desktop approval records or emulator
    // source are touched, and screenshots above came from actual wheel input.
    const storagePath = `/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`;
    const storageQuery = `path=${encodeURIComponent(storagePath)}`;
    const stored = JSON.parse(await getText(server.url, `/api/storage/read?${storageQuery}`));
    stored.data['drawing-v2-0'] = '{invalid composition';
    await getText(server.url, `/api/storage/write?${storageQuery}`, 'POST', JSON.stringify(stored));
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]);
    await wait(900);
    await outcome('malformed-save-relaunch');
    await press('ok'); await press('ok');
    const recovered = await capture('18-malformed-recovered');
    check('Malformed saved state recovers to the original empty loom',
      recovered.front.equals(empty.front) && recovered.back.equals(empty.back));
    await press('up');
    await wait(1250);
    check('Fresh weaving replaces the malformed save with a valid composition',
      hasComposition(await savedComposition('recovered-new-column'), [0], 0));
    await press('back');
    await press('back');
    await press('back');
    await wait(350);
    await outcome('recovered-back-exit', true);
    await getText(server.url, settingsQuery, 'PUT', JSON.stringify({ version: settings.version, values: { drawing_sound: true } }));
    check('Native Setup stores the opt-in sound preference',
      JSON.parse(await getText(server.url, settingsQuery)).values?.drawing_sound === true);
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]);
    await wait(900);
    const stream = await fetch(`${server.url}/_emu/events`, { signal: audioEnd.signal });
    assert.equal(stream.status, 200);
    audioRead = (async () => {
      const reader = stream.body.getReader();
      const decode = new TextDecoder();
      let pending = "";
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          pending += decode.decode(value, { stream: true });
          let boundary;
          while ((boundary = pending.indexOf("\n\n")) !== -1) {
            const event = pending.slice(0, boundary);
            pending = pending.slice(boundary + 2);
            if (event.startsWith("event: audio\ndata: ")) {
              const data = JSON.parse(event.slice(19));
              if (data.action === "play") audioEvents.push(data.seconds);
            }
          }
        }
      } catch (error) {
        if (!audioEnd.signal.aborted) throw error;
      }
    })();
    await press('ok'); await press('ok');
    await press('ok');
    await press('up', 3);
    check('Opt-in produces app audio on the emulator speaker',
      audioEvents.some(seconds => seconds > .05 && seconds < .07)
      && audioEvents.some(seconds => seconds > .015 && seconds < .03));
    await wait(1200);
    const preAccent = await savedComposition('pre-accent-position');
    assert(preAccent.columns.length < 11);
    await press('up', 11 - preAccent.columns.length);
    await wait(1200);
    const beforeAuto = await savedComposition('before-auto-sound');
    assert.equal(beforeAuto.columns.length, 11);
    const beforeAutoAudio = audioEvents.length;
    await press('start');
    const isAutoTap = seconds => seconds > .026 && seconds < .028;
    const isAccent = seconds => seconds > .032 && seconds < .034;
    const autoTaps = () => audioEvents.slice(beforeAutoAudio).filter(s => isAutoTap(s) || isAccent(s));
    const deadline = Date.now() + 7800;
    while (autoTaps().length < 4 && Date.now() < deadline) await wait(40);
    await press('start');
    const rhythm = audioEvents.slice(beforeAutoAudio);
    const afterAuto = await savedComposition('after-auto-sound');
    check('Auto plays one clack per stitch, with a brighter replacement at the colour crossing',
      rhythm.length >= 4 && isAutoTap(rhythm[0]) && isAccent(rhythm[1])
      && rhythm.slice(2).every(isAutoTap)
      && afterAuto.columns.length - beforeAuto.columns.length === rhythm.length);
    await wait(1200);
    check('Pausing Auto stops its audio feedback', audioEvents.length === beforeAutoAudio + rhythm.length);
    report.audioEvents = audioEvents;
    const originalDrawnFrame = (await readFrames()).front;
    await press('back'); await press('down'); await press('ok'); await press('up');
    const rugPreview = await capture('22-diamond-rug-preview', false);
    const lit = (frame, x, y) => frame.subarray((y * 72 + x) * 3, (y * 72 + x + 1) * 3).some(v => v > 0);
    check('Diamond Rug uses the shared card split with a full-height swatch at right',
      !rugPreview.front.equals(originalDrawnFrame) && !lit(rugPreview.front, 35, 0)
      && lit(rugPreview.front, 36, 0) && lit(rugPreview.front, 71, 15));
    await press('back');
    check('Cancelling pattern preview leaves the existing drawing unchanged',
      JSON.stringify(await savedComposition('pattern-cancelled')) === JSON.stringify(afterAuto));
    await press('ok'); await press('up'); await press('ok');
    check('Separate rug starts blank without clearing the original',
      (await readFrames()).front.equals(empty.front)
      && JSON.stringify(await savedComposition('original-while-rug-open')) === JSON.stringify(afterAuto));
    await press('up', 17); await wait(1250);
    const rugMade = await capture('23-diamond-rug-drawing', false);
    const savesPath = `/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`;
    const readSlots = async () => JSON.parse(await getText(server.url,`/api/storage/read?path=${encodeURIComponent(savesPath)}`)).data;
    const slots = await readSlots();
    const rugSaved = JSON.parse(slots["drawing-v3-rug-0"]);
    check('Rug stitches write only to their own save slot',
      rugSaved.pattern === 'rug' && rugSaved.columns.length === 17
      && JSON.stringify(JSON.parse(slots["drawing-v2-0"])) === JSON.stringify(afterAuto));
    await press('back'); await press('back'); await press('back'); await wait(350);
    await outcome('rug-exit', true);
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]); await wait(900); await press('ok'); await press('ok');
    check('Reopening Weft remembers the selected rug and its exact drawing',
      rugMade.front.equals((await readFrames()).front));
    await press('back'); await press('down'); await press('ok'); await press('down'); await press('ok');
    check('Switching back restores the original exactly and leaves the rug intact',
      originalDrawnFrame.equals((await readFrames()).front)
      && (await readSlots())["drawing-v3-rug-0"] === slots["drawing-v3-rug-0"]);

    await press('back'); await press('back');
    await press('ok'); await press('up', 2);
    const herringbonePreview = await capture('25-herringbone-preview', false);
    await press('ok');
    check('Herringbone has a distinct preview card and starts a separate blank drawing',
      !herringbonePreview.front.equals(rugPreview.front) && await seesFront(empty.front, 'fail-herringbone-open'));
    await press('up', 7); await wait(1250);
    const loose = await capture('29-herringbone-loose', false);
    const isThread = seconds => seconds > .023 && seconds < .025;
    const isLock = seconds => seconds > .042 && seconds < .044;
    const isUnwind = seconds => seconds > .017 && seconds < .019;
    const motifStartAudio = audioEvents.length;
    await press('up'); await wait(350);
    const locked = await capture('30-herringbone-locked', false);
    const headChanged = (a,b) => Array.from({length:16},(_,y)=>y*72*3)
      .some(i=>!a.subarray(i,i+7*3).equals(b.subarray(i,i+7*3)));
    check('Herringbone draws the whole visible lock and exactly one completion sound',
      headChanged(loose.front, locked.front) && audioEvents.slice(motifStartAudio).length === 1 && isLock(audioEvents[motifStartAudio]));
    await press('down'); await wait(400);
    check('Undo reopens the motif and plays only the undo sound',
      await seesFront(loose.front, 'fail-herringbone-unwind')
      && audioEvents.length === motifStartAudio + 2 && isUnwind(audioEvents[motifStartAudio+1]));
    await press('up'); await wait(250); await press('up'); await wait(1250);
    check('The lock cue is followed by a regular dry stitch on the next detent',
      audioEvents.length === motifStartAudio + 4 && isLock(audioEvents[motifStartAudio+2]) && isThread(audioEvents[motifStartAudio+3]));
    const herringboneDrawing = await capture('26-herringbone-drawing', false);
    await press('back'); await press('down'); await press('ok'); await press('up');
    const patchworkPreview = await capture('27-patchwork-preview', false);
    await press('start');
    check('Patchwork is visually distinct and opens an independent blank drawing',
      !patchworkPreview.front.equals(herringbonePreview.front) && await seesFront(empty.front, 'fail-patchwork-open'));
    await press('ok'); await press('up', 11); await wait(1250);
    const patchworkDrawing = await capture('28-patchwork-drawing', false);
    const newSlots = await readSlots();
    check('Both new patterns save exactly their own stitches without changing Original or Diamond Rug',
      hasComposition(JSON.parse(newSlots["drawing-v3-herringbone-0"]), Array(9).fill(0), 0)
      && hasComposition(JSON.parse(newSlots["drawing-v3-patchwork-0"]), Array(11).fill(1), 1)
      && newSlots["drawing-v3-rug-0"] === slots["drawing-v3-rug-0"]
      && newSlots["drawing-v2-0"] === slots["drawing-v2-0"]);
    await press('back'); await press('back'); await press('back'); await wait(350);
    await outcome('patchwork-exit', true);
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]); await wait(900);
    await press('ok'); await press('ok');
    check('Relaunch remembers Patchwork and restores the exact drawing', await seesFront(patchworkDrawing.front, 'fail-patchwork-restore'));
    await press('back'); await press('down'); await press('ok'); await press('down'); await press('ok');
    check('The wheel moves backward from Patchwork to the saved Herringbone', await seesFront(herringboneDrawing.front, 'fail-herringbone-restore'));
    await press('back'); await press('down'); await press('ok'); await press('up', 2); await press('ok');
    check('The picker wraps forward from Patchwork to the preserved Original', await seesFront(originalDrawnFrame, 'fail-original-wrap'));

    await press('back');
    await press('up');
    await press('ok');
    await press('ok');
    const reset = await capture('21-new-drawing', false);
    check('Confirmed New Drawing replaces the old composition with an empty canvas',
      hasComposition(await savedComposition('clear-confirmed'), [], 0, 0)
      && reset.front.equals(empty.front));
    check('Start Fresh leaves both other palette saves unchanged',
      hasComposition(await savedComposition('after-hours-survived-reset', 1), Array(6).fill(1), 1, 1)
      && hasComposition(await savedComposition('sea-glass-survived-reset', 2), Array(4).fill(0), 0, 2));
    await outcome('sound-and-new-drawing');
    await press('back');
    await press('back');
    await press('back');
    await wait(350);
    await outcome('new-drawing-exit', true);

    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]); await wait(900);
    await press('ok'); await press('ok');
    await press('start');
    const checkpointDeadline = Date.now() + 7800;
    let checkpoint;
    do {
      checkpoint = await savedComposition('auto-checkpoint');
      if (checkpoint.columns.length > 0) break;
      await wait(100);
    } while (Date.now() < checkpointDeadline);
    // The timer is time-based; slow frames can legitimately reduce stitch
    // count. Focused fake-clock tests give the exact eight-stitch cadence.
    const checkpointCount = checkpoint.columns.length;
    const checkpointColumns = Array(checkpointCount).fill(0);
    check('Continuous Auto persists the first checkpoint without pause or exit',
      checkpointCount > 0 && checkpointCount <= 9 && hasComposition(checkpoint, checkpointColumns, 0));
    // Stop from the firmware API, not Back/Start: the app gets no in-app save action.
    await runNode([cli, 'app', 'stop', '--addr', address]);
    await wait(250);
    await outcome('interrupted-auto-exit', true);
    check('Forced stop leaves the exact Auto checkpoint intact',
      hasComposition(await savedComposition('after-auto-interruption'), checkpointColumns, 0));
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]); await wait(900);
    await press('ok'); await press('ok');
    const reopenedCheckpoint = await readFrames();
    await wait(1200);
    const pausedCheckpoint = await readFrames();
    check('Auto checkpoint relaunches paused on both displays',
      !reopenedCheckpoint.front.equals(empty.front)
      && reopenedCheckpoint.front.equals(pausedCheckpoint.front)
      && reopenedCheckpoint.back.equals(pausedCheckpoint.back));
    await press('down'); await wait(1200);
    check('The reopened loom unwinds from exactly the persisted checkpoint',
      hasComposition(await savedComposition('unwind-after-checkpoint'), checkpointColumns.slice(1), 0));

    if (process.env.WEFT_CAPTURE_CATALOG === '1') {
      // Make complete, varied designs through the normal controls, not injected images.
      async function fillCatalog(stage, pattern, palette, sections) {
        await press('back'); await press('up'); await press('ok'); await press('ok');
        for (const [i, columns] of sections.entries()) {
          if (i) await press('ok');
          await press('up', columns);
        }
        await capture(stage);
        const path = `/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`;
        const slot = JSON.parse(await getText(server.url, `/api/storage/read?path=${encodeURIComponent(path)}`));
        const actual = JSON.parse(slot.data[`drawing-v3-${pattern}-${palette}`]);
        const expected = sections.flatMap((n, i) => Array(n).fill(i % 3));
        check(`${pattern}: complete catalog image is a real saved 72-column drawing`,
          actual.pattern === pattern && hasComposition(actual, expected, (sections.length - 1) % 3, palette));
      }
      await press('back'); await press('down'); await press('ok'); await press('down'); await press('ok');
      await fillCatalog('catalog-patchwork', 'patchwork', 0, [18, 18, 18, 18]);
      await press('back'); await press('back'); await press('up'); await press('ok'); await press('up', 2); await press('ok');
      await fillCatalog('catalog-herringbone', 'herringbone', 1, [16, 16, 16, 16, 8]);
      await press('back'); await press('back'); await press('up'); await press('ok'); await press('up');
      await capture('catalog-pattern-picker');
      await press('ok');
      await fillCatalog('catalog-diamond-rug', 'rug', 2, [18, 18, 18, 18]);
      // Switch to the Original in the same palette. Its four saved starter
      // columns are from wheel input earlier in this clean native run.
      await press('back'); await press('down'); await press('ok'); await press('down'); await press('ok');
      const originalStarter = await savedComposition('catalog-original-starter', 2);
      check('Original catalog capture starts from its own four input-generated columns',
        hasComposition(originalStarter, Array(4).fill(0), 0, 2));
      await press('up', 12);
      for (const columns of [12, 16, 12, 16]) {
        await press('ok');
        await press('up', columns);
      }
      await capture('catalog-original');
      const originalCatalog = await savedComposition('catalog-original-full', 2);
      const originalFull = [16, 12, 16, 12, 16].flatMap((n, i) => Array(n).fill(i % 3));
      check('Original: complete catalog image is a real saved 72-column drawing',
        hasComposition(originalCatalog, originalFull, 1, 2));

    }
    await press('back'); await press('back'); await press('back'); await wait(350);
    await outcome('checkpoint-smoke-exit', true);
    // Firmware loads its own storage envelope before Weft can read the composition key.
    const damagedEnvelope = '{"format_version":1,"data":';
    await getText(server.url, `/api/storage/write?${storageQuery}`, 'POST', damagedEnvelope);
    assert.equal(await getText(server.url, `/api/storage/read?${storageQuery}`), damagedEnvelope);
    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]);
    await wait(900);
    await outcome('damaged-storage-relaunch');
    const resetStore = JSON.parse(await getText(server.url, `/api/storage/read?${storageQuery}`));
    check('Firmware resets the damaged storage envelope before user input',
      resetStore.format_version === 1 && resetStore.data != null && Object.keys(resetStore.data).length === 0);
    await press('back');
    await wait(350);
    await outcome('damaged-storage-back-exit', true);
    report.passed = true;
  } catch (error) {
    report.error = String(error?.message || error);
    process.exitCode = 1;
  } finally {
    audioEnd.abort();
    if (audioRead) await audioRead;
    if (server) {
      try {
        const logs = await barLog(server.port);
        await writeFile(join(outputDir, 'logs.json'), `${JSON.stringify(logs.lines || logs, null, 2)}\n`);
      } catch (error) {
        report.logCaptureError = String(error?.message || error);
        report.passed = false;
        process.exitCode = 1;
      } finally {
        try { await server.stop(); } catch (error) {
          report.cleanupError = String(error?.message || error);
          report.passed = false;
          process.exitCode = 1;
        }
      }
    }
    await rm(dataDir, { recursive: true, force: true });
    await writeFile(join(outputDir, 'commands.log'), commandLog.join(''));
    await writeFile(join(outputDir, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  }
  console.log(`${report.passed ? 'PASS' : 'FAIL'}: ${manifest?.id || 'Weft'}; artifacts ${outputDir}`);
  if (report.error) console.error(report.error);
}
