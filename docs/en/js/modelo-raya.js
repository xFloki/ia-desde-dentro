// La red y la búsqueda de proyectos/cuatro-en-raya. Un tablero son 42 casillas por filas desde abajo: 1 mía, −1 del rival.
import { cargarPesos, densa, softmax } from "./pesos.js";
const { pesos: [WL, bL, WJ, bJ, WP, bP, WV, bV] } = await cargarPesos("raya");
export const LINEAS = [[0, 1], [1, 0], [1, 1], [1, -1]].flatMap(([df, dc]) => Array.from({ length: 42 }, (_, i) => [Math.floor(i / 7), i % 7]).filter(([f, c]) => f + 3 * df < 6 && c + 3 * dc >= 0 && c + 3 * dc < 7).map(([f, c]) => [0, 1, 2, 3].map(i => (f + i * df) * 7 + c + i * dc)));
export const legales = t => [0, 1, 2, 3, 4, 5, 6].filter(c => !t[35 + c]);
export const caida = (t, c) => { let i = c; while (t[i]) i += 7; return i; };
export const poner = (t, c) => { const i = caida(t, c), n = t.map(v => -v || 0); n[i] = -1; return n; }; // visto ya por el otro
export const lineaDe = (t, quien) => LINEAS.find(l => l.every(i => t[i] === quien));
export function opinar(t) {
  const x = new Float32Array(69 * 16), v = new Float32Array(8);
  LINEAS.forEach((l, k) => { l.forEach((i, j) => { v[2 * j] = +(t[i] === 1); v[2 * j + 1] = +(t[i] === -1); }); densa(v, WL, bL).forEach((s, j) => x[k * 16 + j] = Math.max(0, s)); });
  const h = densa(x, WJ, bJ).map(s => Math.max(0, s)), z = densa(h, WP, bP), ok = legales(t), p = softmax(ok.map(c => z[c])), P = Array(7).fill(0);
  ok.forEach((c, i) => P[c] = p[i]);
  return { P, nota: Math.tanh(densa(h, WV, bV)[0]) };
}
const nodo = t => { if (lineaDe(t, -1)) return { t, fin: true, nota: -1 }; const ok = legales(t); if (!ok.length) return { t, fin: true, nota: 0 }; return { t, ok, ...opinar(t), N: Array(7).fill(0), W: Array(7).fill(0), hijos: [] }; };
export function buscar(t, simulaciones, explorar = 1.5) {
  const raiz = nodo(t);
  for (let s = 0; s < simulaciones; s++) {
    let n = raiz, v; const camino = [];
    for (;;) {
      const total = Math.sqrt(n.N.reduce((a, b) => a + b, 1));
      let c = -1, mejor = -Infinity;
      for (const k of n.ok) { const u = n.W[k] / Math.max(n.N[k], 1) + explorar * n.P[k] * total / (1 + n.N[k]); if (u > mejor) { mejor = u; c = k; } }
      camino.push([n, c]);
      const nuevo = !n.hijos[c]; n = n.hijos[c] ??= nodo(poner(n.t, c));
      if (nuevo || n.fin) { v = n.nota; break; }
    }
    for (const [m, c] of camino.reverse()) { v = -v; m.N[c]++; m.W[c] += v; }
  }
  const ya = raiz.ok.find(c => lineaDe(poner(t, c), -1)); // si puede ganar ya, gana
  if (ya !== undefined) { raiz.N.fill(0); raiz.W.fill(0); raiz.N[ya] = raiz.W[ya] = simulaciones; }
  return { visitas: raiz.N, medias: raiz.W.map((w, i) => raiz.N[i] ? w / raiz.N[i] : null), P: raiz.P, nota: raiz.nota };
}
