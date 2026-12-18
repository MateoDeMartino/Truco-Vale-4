// Instala Truco Vale 4 como app de escritorio en Linux (aparece en el menú de aplicaciones).
// Uso: pnpm run app   (compila y después corre este script)
// Copia la app a ~/.local/share/trucovale4/ y crea el acceso directo en
// ~/.local/share/applications/. La ventana es Chrome/Chromium/Brave en modo app, con un
// perfil propio (así guarda la partida aparte y el dock la agrupa con su ícono).
// Para desinstalar: node scripts/instalar-app.mjs --desinstalar

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DATA = process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share');
const DEST = path.join(DATA, 'trucovale4');
const DESKTOP = path.join(DATA, 'applications', 'trucovale4.desktop');
const WM_CLASS = 'TrucoVale4';

if (process.platform !== 'linux') {
  console.error('Por ahora la app de escritorio solo se instala en Linux.');
  process.exit(1);
}

if (process.argv.includes('--desinstalar')) {
  fs.rmSync(DEST, { recursive: true, force: true });
  fs.rmSync(DESKTOP, { force: true });
  console.log('Truco Vale 4 desinstalado (se borró también la partida guardada).');
  process.exit(0);
}

function findBrowser() {
  for (const b of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser', 'microsoft-edge']) {
    try {
      return execFileSync('which', [b], { encoding: 'utf8' }).trim();
    } catch (e) {
      /* no está */
    }
  }
  return null;
}

const browser = findBrowser();
if (!browser) {
  console.error('Hace falta Chrome, Chromium, Brave o Edge para abrir la app (Firefox no tiene modo app).');
  process.exit(1);
}

const files = [
  ['app/index.html', 'index.html'],
  ['app/app.css', 'app.css'],
  ['app/shim.js', 'shim.js'],
  ['media/truco.css', 'truco.css'],
  ['media/peerjs.min.js', 'peerjs.min.js'],
  ['dist/media/webview.js', 'webview.js'],
  ['images/icon.png', 'icon.png'],
];
fs.mkdirSync(DEST, { recursive: true });
for (const [from, to] of files) {
  const src = path.join(ROOT, from);
  if (!fs.existsSync(src)) {
    console.error(`Falta ${from}. ¿Corriste pnpm run build?`);
    process.exit(1);
  }
  fs.copyFileSync(src, path.join(DEST, to));
}

const version = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
const q = (s) => `"${s.replace(/(["`$\\])/g, '\\$1')}"`; // comillas del formato .desktop
const exec = [
  browser,
  `--app=file://${path.join(DEST, 'index.html')}`,
  `--user-data-dir=${path.join(DEST, 'perfil')}`,
  `--class=${WM_CLASS}`,
  '--window-size=420,780',
  '--no-first-run',
  '--no-default-browser-check',
]
  .map(q)
  .join(' ');

fs.mkdirSync(path.dirname(DESKTOP), { recursive: true });
fs.writeFileSync(
  DESKTOP,
  `[Desktop Entry]
Type=Application
Name=Truco Vale 4
Comment=Truco argentino contra la CPU u online
Keywords=truco;cartas;juego;
Exec=${exec}
Icon=${path.join(DEST, 'icon.png')}
Categories=Game;CardGame;
StartupNotify=true
StartupWMClass=${WM_CLASS}
X-TrucoVale4-Version=${version}
`
);
fs.chmodSync(DESKTOP, 0o755);
try {
  execFileSync('update-desktop-database', [path.dirname(DESKTOP)], { stdio: 'ignore' });
} catch (e) {
  /* opcional: GNOME detecta el archivo igual */
}

console.log(`Truco Vale 4 ${version} instalado en ${DEST}`);
console.log('Buscalo como "Truco Vale 4" en el menú de aplicaciones.');
