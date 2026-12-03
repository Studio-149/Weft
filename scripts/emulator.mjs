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

async function getText(base, path, method = 'GET') {
  const response = await fetch(`${base}${path}`, {
    method,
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
  async function capture(stage) {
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
  async function savedComposition(stage) {
    // Read our app's persisted state through the ordinary device storage API,
    // as the official emulator's app-storage tests do. This changes no state.
    const path = `/ext/apps_data/jsrunner/${manifest.id}.localstorage.json`;
    const stored = JSON.parse(await getText(server.url, `/api/storage/read?path=${encodeURIComponent(path)}`));
    const raw = stored.data?.['composition-v1'];
    assert.equal(typeof raw, 'string', `${stage}: the composition was not persisted`);
    const composition = JSON.parse(raw);
    report.savedCompositions[stage] = composition;
    return composition;
  }
  function hasComposition(composition, columns, thread) {
    return composition.version === 1 && composition.palette === 0 && composition.thread === thread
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
    await outcome('launch');

    const menu = await capture('01-menu');
    await press('up');
    const nextPalette = await readFrames();
    check('Clockwise wheel changes the palette menu', !menu.back.equals(nextPalette.back));
    await press('down');
    check('Counterclockwise wheel restores the previous menu selection', menu.back.equals((await readFrames()).back));
    await press('ok');
    const empty = await capture('02-empty-loom');
    check('OK opens the loom', !menu.back.equals(empty.back));

    await press('up', 12);
    const woven = await capture('03-weave');
    check('Clockwise wheel draws visible weave', !empty.front.equals(woven.front));
    await wait(1200); // Allow the app's one-second idle save to finish.
    check('Twelve clockwise detents persist exactly twelve first-thread columns',
      hasComposition(await savedComposition('after-twelve'), Array(12).fill(0), 0));
    await press('ok');
    check('OK changes the selected thread', !woven.back.equals((await readFrames()).back));
    await press('up', 8);
    const secondThread = await capture('04-second-thread');
    check('Weaving with the next thread changes the canvas', !woven.front.equals(secondThread.front));
    await wait(1200);
    check('Eight further detents persist exactly twenty columns with the selected thread',
      hasComposition(await savedComposition('after-twenty'), [...Array(12).fill(0), ...Array(8).fill(1)], 1));
    await press('down', 3);
    const undone = await capture('05-undo');
    check('Counterclockwise wheel removes visible weave', !secondThread.front.equals(undone.front));
    await wait(1200);
    check('Three counterclockwise detents persist exactly seventeen columns',
      hasComposition(await savedComposition('after-undo'), [...Array(12).fill(0), ...Array(5).fill(1)], 1));

    await press('start');
    await wait(1200);
    const auto = await capture('06-auto');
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
    check('Back returns to the palette menu', !paused.back.equals(returnMenu.back));
    await outcome('back-to-menu');
    await press('back');
    await wait(350);
    await outcome('back-exit', true);

    since = Date.now();
    await runNode([cli, 'app', 'run', '--addr', address]);
    await wait(900);
    await outcome('relaunch');
    await press('ok');
    const restored = await capture('09-restored');
    check('Relaunch restores the saved canvas and thread', paused.front.equals(restored.front) && paused.back.equals(restored.back));
    await wait(1100);
    check('Restored weaving stays paused', restored.front.equals((await readFrames()).front));
    await press('back');
    await press('back');
    await wait(350);
    await outcome('restored-back-exit', true);
    report.passed = true;
  } catch (error) {
    report.error = String(error?.message || error);
    process.exitCode = 1;
  } finally {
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
