import { buildHdPacks } from './build-hd-packs.mjs';
import { cpSync, mkdirSync, existsSync, statSync, readdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const output = join(root, 'public');
const required = [
  'index.html', 'style.css', 'experience.js',
  'assets/keyframes/desktop-16x9',
  'assets/clips-flow/desktop-16x9',
  'assets/archives',
  'assets/scroll-preview',
  'units',
  'dist/melificacao-desktop-1080p.mp4',
  'dist/melificacao-mobile-1080p.mp4',
];

function check(relative) {
  if (!existsSync(join(root, relative))) throw new Error('Arquivo obrigatório ausente: ' + relative);
}
for (const path of required) check(path);
for (let i = 1; i <= 9; i++) {
  const n = String(i).padStart(2, '0');
  check('assets/keyframes/desktop-16x9/FotoMel' + n + '.png');
  if (i === 9) break;
  check('assets/clips-flow/desktop-16x9/VideoMel' + n + '.mp4');
  check('assets/archives/videomel' + n + '.zip');
  check('units/videomel' + n + '/index.html');
  check('assets/scroll-preview/chapter-' + n + '.webp');
  for (let frame = 0; frame < 180; frame++) {
    check('units/videomel' + n + '/quadros/' + String(frame).padStart(3, '0') + '.jpg');
  }
}
// Only the generated deployment directory is cleared; no source asset is modified.
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const path of required) {
  const destination = join(output, path);
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(join(root, path), destination, { recursive: true });
}
function count(dir) {
  let files = 0, bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const item = join(dir, entry.name);
    if (entry.isDirectory()) { const n = count(item); files += n.files; bytes += n.bytes; }
    else if (entry.isFile()) { files++; bytes += statSync(item).size; }
  }
  return { files, bytes };
}
buildHdPacks(root, output);
const result = count(output);
console.log('Melificação: 8 unidades + 1.440 quadros verificados.');
console.log('Saída public/: ' + result.files + ' arquivos / ' + (result.bytes / 1e6).toFixed(1) + ' MB.');
