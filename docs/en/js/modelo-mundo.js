// El péndulo del módulo 33: las leyes de verdad, los modelos aprendidos y el planificador.
import { cargarPesos, densa } from "./pesos.js";
const { ficha, pesos } = await cargarPesos("mundo");
export const FUERZA = 2, prueba = ficha.prueba, limitar = (x, a, b) => Math.min(b, Math.max(a, x));
export function mover([c, s, v], a) { let g = Math.atan2(s, c); v = limitar(v + .05 * (15 * Math.sin(g) + 3 * limitar(a, -FUERZA, FUERZA)), -8, 8); g += .05 * v; return [Math.cos(g), Math.sin(g), v]; }
// k = 0, 1 o 2: lo aprendido con 1, 3 u 8 partidas.
export const aprendido = k => {
  const [W1, b1, W2, b2, W3, b3] = pesos.slice(6 * k, 6 * k + 6), { media, ancho } = ficha.normas[k], tanh = x => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i]); return x; };
  return (e, a) => { const d = densa(tanh(densa(tanh(densa([e[0], e[1], e[2] / 8, a / FUERZA], W1, b1)), W2, b2)), W3, b3), n = e.map((v, i) => v + d[i] * ancho[i] + media[i]), m = Math.hypot(n[0], n[1]) + 1e-9; return [n[0] / m, n[1] / m, n[2]]; };
};
export const premio = (s, a) => (1 + s[0]) / 2 - .02 * Math.abs(s[2]) - .005 * a * a;
// Inventa planes, los vive por dentro y prueba variaciones de los mejores.
export function planear(modelo, s, R, horizonte, previo, planes = 60, rondas = 3) {
  let media = Array.from({ length: horizonte }, (_, t) => previo?.[t + 1] ?? 0), ancho = Array(horizonte).fill(FUERZA), vistos;
  for (let r = 0; r < rondas; r++) {
    vistos = Array.from({ length: planes }, () => { const A = media.map((m, t) => limitar(m + ancho[t] * R.normal(), -FUERZA, FUERZA)); let x = s, nota = 0; const camino = [s]; for (const a of A) { x = modelo(x, a); nota += premio(x, a); camino.push(x); } return { A, nota, camino }; }).sort((a, b) => b.nota - a.nota);
    const top = vistos.slice(0, 8); media = media.map((_, t) => top.reduce((q, p) => q + p.A[t], 0) / 8); ancho = media.map((m, t) => Math.sqrt(top.reduce((q, p) => q + (p.A[t] - m) ** 2, 0) / 8) + .05);
  }
  return { plan: media, vistos };
}
