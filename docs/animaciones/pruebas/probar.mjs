// Prueba visual y automática: node pruebas/probar.mjs [nombre,…] (necesita Playwright).
// Recorre cada animación en todos sus pasos y opciones y avisa de errores, textos cortados o solapados.
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { srv, base } from './servidor.mjs';
const salida = process.env.SALIDA;
if (salida) await mkdir(salida, { recursive: true });
const { CATALOGO } = await import('../nucleo/catalogo.js');
const nombres = process.argv[2] ? process.argv[2].split(',') : Object.keys(CATALOGO);
const nav = await chromium.launch({ executablePath: process.env.CHROME || undefined });
let fallos = 0;
const cola = [[820, 'light'], [770, 'light'], [640, 'light'], [360, 'dark']].flatMap(([W, tema]) => nombres.map((nombre) => [W, tema, nombre]));
const probar = async (W, tema, nombre) => {
  const pag = await nav.newPage({ viewport: { width: W, height: 1000 }, deviceScaleFactor: 1 }), avisos = new Set();
  pag.on('pageerror', (e) => avisos.add(`error: ${e.message}`));
  pag.on('console', (m) => m.type() === 'error' && avisos.add(`consola: ${m.text()}`));
  await pag.goto(`${base}?solo=${nombre}&tema=${tema}`);
  await pag.waitForFunction(() => document.querySelector('ia-animacion')?.g?.W, null, { timeout: 8000 }).catch(() => avisos.add('no se ha montado'));
  await pag.evaluate(() => document.fonts.ready);
  const r = avisos.size ? [] : await pag.evaluate(() => {
    const a = document.querySelector('ia-animacion'), mal = new Set(), cs = a.escena.controles ?? [];
    let combos = [{}];
    for (const c of cs) combos = combos.flatMap((o) => (c.tipo === 'opciones' ? c.opciones.map((x) => x[0]) : c.tipo === 'libre' ? [c.valor] : [c.min, c.valor, c.max]).map((x) => ({ ...o, [c.id]: x })));
    if (combos.length > 24) combos = combos.filter((_, i) => i % Math.ceil(combos.length / 24) === 0);
    for (const o of combos) {
      for (const [k, x] of Object.entries(o)) a.cambiar(k, x);
      for (let T = 0; T <= a.n + 1e-9; T += 0.25) {
        a.ir(T);
        const t = a.g.textos.filter((x) => x.alfa > 0.5), en = `T=${T} ${JSON.stringify(o)}`;
        if (/NaN|undefined/.test(a.texto.textContent + a.titulo.textContent + t.map((x) => x.s).join())) mal.add(`valor roto en ${en}`);
        // Solo en reposo se exige que nada se pise.
        if (T % 1 || !T) continue;
        if (a.altos) for (const x of t) if (x.y + x.h > a.altos[a.paso] + 1) mal.add(`tapado por el marco «${x.s}» en ${en}`);
        for (const x of t) if (x.x < -1 || x.x + x.w > a.g.W + 1 || x.y < -1 || x.y + x.h > a.g.H + 1) mal.add(`cortado «${x.s}» en ${en}`);
        for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
          const p = t[i], q = t[j], dx = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), dy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
          if (dx > 2 && dy > 3) mal.add(`se pisan «${p.s}» y «${q.s}» en ${en}`);
        }
      }
    }
    const volver = () => { for (const c of cs) a.cambiar(c.id, c.valor); }; volver();
    // Reto: no viene resuelto y la solución propuesta lo resuelve.
    const rt = a.escena.reto;
    if (!rt) mal.add('no tiene reto');
    else {
      if (rt.logrado(a.valores, a.datos)) mal.add('el reto viene ya resuelto');
      a.poner({ ...a.valores, ...rt.solucion });
      if (!rt.logrado(a.valores, a.datos)) mal.add('la solución del reto no lo resuelve');
      volver();
    }
    // Asas y zonas: dentro del dibujo, con nombre, y aguantan valores extremos.
    let toques = 0;
    for (let T = 1; T <= a.n; T++) {
      const mirar = (que) => { for (let t = Math.max(0, T - 0.5); t <= a.n; t += 0.5) { a.ir(t); if (/NaN|undefined|Infinity/.test(a.texto.textContent + a.g.textos.map((x) => x.s).join())) mal.add(`valor roto al tocar ${que}`); } volver(); a.ir(T); };
      a.ir(T);
      const { zonas, asas } = a.g;
      toques += asas.length + zonas.filter((z) => z.id).length;
      for (const z of [...zonas, ...asas]) {
        if (!z.etiqueta && !z.nota) mal.add(`zona o asa «${z.id}» sin etiqueta en T=${T}`);
        const [x, y, X, Y] = z.mover ? [z.x, z.y, z.x, z.y] : [z.x, z.y, z.x + z.w, z.y + z.h];
        if (x < -1 || y < -1 || X > a.g.W + 1 || Y > a.g.H + 1) mal.add(`zona o asa «${z.etiqueta ?? z.nota}» fuera del dibujo en T=${T}`);
        if (z.id && !(z.id in a.valores)) mal.add(`el control «${z.id}» no existe`);
      }
      for (let i = 0; i < asas.length; i++) for (const [x, y] of [[0, 0], [a.g.W, a.g.H], [a.g.W / 2, a.g.H / 2]]) { const z = a.g.asas[i]; if (!z) continue; const v = z.mover(x, y); if (v !== undefined) a.cambiar(z.id, v); mirar(z.etiqueta); }
      const con = zonas.filter((z) => z.id);
      for (const i of new Set([0, con.length >> 1, con.length - 1])) { const z = con[i]; if (!z) continue; a.cambiar(z.id, typeof z.valor === 'function' ? z.valor(a.valores[z.id], !z.puesto) : z.valor); mirar(z.etiqueta ?? z.nota); }
    }
    if (!toques) mal.add('no se puede tocar nada dentro del dibujo');
    if (document.documentElement.scrollWidth > innerWidth) mal.add('la página se desborda a lo ancho');
    return [...mal];
  });
  if (salida) await pag.waitForTimeout(350);
  if (salida && !avisos.size) for (let k = 1; k <= await pag.evaluate(() => document.querySelector('ia-animacion').n); k++) {
    await pag.evaluate((k) => document.querySelector('ia-animacion').ir(k), k);
    await pag.locator('ia-animacion').screenshot({ path: `${salida}/${nombre}-${W}-${k}.png` });
  }
  const todo = [...avisos, ...r];
  fallos += todo.length;
  console.log(`${todo.length ? 'MAL' : 'bien'}  ${nombre} ${W}px ${tema}${todo.slice(0, 6).map((x) => `\n     ${x}`).join('')}`);
  
  await pag.close();
};
await Promise.all([1, 2, 3, 4].map(async () => { while (cola.length) await probar(...cola.shift()); }));
await nav.close(); srv.close();
process.exit(fallos ? 1 : 0);
