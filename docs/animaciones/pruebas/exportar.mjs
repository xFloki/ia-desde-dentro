// Versión GIF de cada animación, para sitios sin JavaScript como los README de GitHub.
// node pruebas/exportar.mjs [nombre,…]  Necesita Playwright y ffmpeg. Escribe en gif/.
import { mkdtemp, mkdir, writeFile, rm, stat } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { srv, base } from './servidor.mjs';
import { CATALOGO } from '../nucleo/catalogo.js';
const FPS = 10, ANCHO = 720, destino = new URL('../gif/', import.meta.url).pathname, correr = promisify(execFile);
await mkdir(destino, { recursive: true });
const cola = process.argv[2] ? process.argv[2].split(',') : Object.keys(CATALOGO), nav = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const exportar = async (nombre) => {
  const pag = await nav.newPage({ viewport: { width: ANCHO + 32, height: 1000 } }), dir = await mkdtemp(join(tmpdir(), 'gif-'));
  await pag.goto(`${base}?solo=${nombre}&tema=light`);
  await pag.waitForFunction(() => document.querySelector('ia-animacion')?.g?.W);
  const pasos = await pag.evaluate(async () => {
    await document.fonts.ready;
    const a = document.querySelector('ia-animacion'), e = document.createElement('style');
    e.textContent = '.mandos, .ajustes, .reto, .pista, .capa { display: none !important; } figure { border-radius: 0; padding: 20px 12px 16px; } :host { margin: 0; }';
    a.shadowRoot.append(e);
    await new Promise((ok) => setTimeout(ok, 100));
    // El alto debe ser el mismo en todos los fotogramas.
    const caja = a.shadowRoot.querySelector('.explicacion'), altos = a.pasos.map((_, k) => { a.ir(k + 1); return caja.offsetHeight; });
    caja.style.minHeight = `${Math.max(...altos)}px`;
    return a.pasos.map((p) => p.dur ?? 2.5);
  });
  const lista = [], el = pag.locator('ia-animacion');
  let n = 0;
  for (let k = 0; k < pasos.length; k++) for (let m = Math.round(pasos[k] * FPS), j = 1; j <= m; j++) {
    const palabras = await pag.evaluate((T) => { const a = document.querySelector('ia-animacion'); a.ir(T); return a.texto.textContent.split(' ').length; }, k + j / m);
    const f = `${String(n++).padStart(4, '0')}.png`;
    await el.screenshot({ path: join(dir, f) });
    // Al acabar cada paso el fotograma se queda quieto lo que se tarda en leer su texto.
    lista.push(`file '${f}'\nduration ${j < m ? 1 / FPS : Math.max(2, palabras / 3 - pasos[k] / 2).toFixed(1)}`);
  }
  await pag.close();
  await writeFile(join(dir, 'lista.txt'), `${lista.join('\n')}\nfile '${String(n - 1).padStart(4, '0')}.png'\n`);
  const sal = join(destino, `${nombre}.gif`);
  await correr('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', join(dir, 'lista.txt'), '-vf', 'split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-fps_mode', 'vfr', '-loop', '0', sal]);
  await rm(dir, { recursive: true });
  console.log(`${nombre}.gif  ${n} fotogramas  ${Math.round((await stat(sal)).size / 1024)} KB`);
};
await Promise.all([1, 2, 3, 4].map(async () => { for (let n; (n = cola.shift());) await exportar(n); }));
await nav.close(); srv.close();
