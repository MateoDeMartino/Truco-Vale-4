// Copia los logs de conexión de Truco Vale 4 que guarda VS Code a la carpeta logs/ del repo.
// Uso: pnpm run logs
// VS Code escribe un log por sesión y por ventana en <config>/logs/<sesión>/window<N>/exthost/<extensión>/.
// Acá quedan como logs/<sesión>-window<N>.log (se saltean los vacíos).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const EXT_DIR = 'TrucoVale4.trucovale4';
const LOG_NAME = 'Truco Vale 4.log';

function configDirs() {
  const home = os.homedir();
  const bases =
    process.platform === 'win32'
      ? [process.env.APPDATA || path.join(home, 'AppData', 'Roaming')]
      : process.platform === 'darwin'
        ? [path.join(home, 'Library', 'Application Support')]
        : [process.env.XDG_CONFIG_HOME || path.join(home, '.config')];
  const apps = ['Code', 'Code - Insiders', 'VSCodium'];
  return bases.flatMap((b) => apps.map((a) => path.join(b, a, 'logs')));
}

const list = (dir) => {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
};

const out = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'logs');
fs.mkdirSync(out, { recursive: true });

let copied = 0;
for (const logsDir of configDirs()) {
  for (const session of list(logsDir)) {
    for (const win of list(path.join(logsDir, session))) {
      const src = path.join(logsDir, session, win, 'exthost', EXT_DIR, LOG_NAME);
      let size = 0;
      try {
        size = fs.statSync(src).size;
      } catch {
        continue;
      }
      if (!size) continue;
      const dest = path.join(out, `${session}-${win}.log`);
      fs.copyFileSync(src, dest);
      console.log(`${path.relative(process.cwd(), dest)}  (${size} bytes)`);
      copied++;
    }
  }
}
console.log(copied ? `${copied} log(s) copiados a logs/` : 'No hay logs de Truco Vale 4 todavía.');
