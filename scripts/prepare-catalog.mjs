// beta.8 prepares the local bundle. The current catalog also uses physical control descriptions.
import { execFileSync } from 'node:child_process';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const pins = JSON.parse(readFileSync(join(root, 'scripts/versions.json'), 'utf8'));
const controls = JSON.parse(readFileSync(join(root, 'docs/catalog-controls.json'), 'utf8'));
const { id } = JSON.parse(readFileSync(join(root, 'src/appmeta/manifest.json'), 'utf8'));
const emulator = process.env.WEFT_EMULATOR_DIR ||
  join(process.env.WEFT_TOOLS_DIR || join(homedir(), '.cache/studio149-weft'), 'emulator');
const revision = dir => execFileSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

const pending = execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' }).trim();
if (pending) throw new Error('Prepare the bundle from a clean checkout so the manifest describes exactly its public source.');

if (revision(emulator) !== pins.emulatorRevision) throw new Error('Use the emulator revision in scripts/versions.json.');
const buttons = ['start', 'encoder', 'ok', 'back'];
if (Object.keys(controls).length !== buttons.length) throw new Error('Describe all four Weft controls.');
for (const key of buttons) {
  const value = controls[key];
  if (typeof value !== 'string' || value.trim() !== value || value.length < 2 || value.length > 120)
    throw new Error('Invalid catalog description for ' + key);
}

execFileSync(process.execPath, [join(emulator, 'packages/server/cli/busy-emulator.mjs'), 'submit', '.', '--full', '--json'],
  { cwd: root, stdio: 'inherit' });
const bundle = join(root, 'submission');
const file = join(bundle, 'applications', id, 'manifest.yml');
const generated = readFileSync(file, 'utf8');
const sha = revision(root);
if (!generated.includes('    origin: https://github.com/Studio-149/Weft.git\n') ||
    !generated.includes('    commit_sha: ' + sha + '\n'))
  throw new Error('Generated manifest does not match this public Weft checkout.');
if (/^controls:/m.test(generated))
  throw new Error('The generator now emits controls. Verify its output before removing the beta.8 compatibility step.');
const block = buttons.map(key => '  ' + key + ': ' + JSON.stringify(controls[key])).join('\n');
writeFileSync(file, generated.trimEnd() + '\ncontrols:\n' + block + '\n');
copyFileSync(join(root, 'docs/CATALOG-PR.md'), join(bundle, 'PR-DESCRIPTION.md'));
console.log('Prepared catalog manifest and PR text for ' + sha + ' in submission/.');
