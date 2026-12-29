// La U-Net de proyectos/inventa-cifras, con sus mismos pesos. Quita ruido hasta que sale una cifra.
import { cargarPesos } from "./pesos.js";
import { multiplicador } from "./multiplicar.js";
export const CUALQUIERA = 10, senal = t => Math.cos(Math.min(1, Math.max(0, t)) * Math.PI / 2 * .98);
const { mem, gemm } = await multiplicador(), { pesos } = await cargarPesos("inventar"), D = pesos[3].length / 9;
let F, sitio = 4; const reservar = n => { const i = sitio; sitio += Math.ceil(n / 4) * 4; return i; };
// Una matriz de pesos con las columnas de 4 en 4, que es como trabaja la pieza rápida.
const matriz = (W, sale) => { const m = Math.ceil(sale / 4) * 4, k = W.length / sale, i = reservar(k * m); return { i, k, m, sale, pon: () => { for (let a = 0; a < k; a++) for (let b = 0; b < sale; b++) F[i + a * m + b] = W[a * sale + b]; } }; };
const lista = []; let n = 0; const toma = () => pesos[n++], guarda = x => (lista.push(x), x);
const conv = () => { const W = toma(), b = toma(); return { W: guarda(matriz(W, b.length)), b, entra: W.length / b.length / 9 }; };
const lineal = sesgo => { const W = toma(), b = sesgo ? toma() : null; return { W, b }; };
const bloque = distinto => { const c1 = conv(), c2 = conv(), aviso = lineal(true); return { c1, c2, aviso, atajo: distinto ? guarda(matriz(toma(), c2.b.length)) : null }; };
const hora = lineal(true), cifras = toma(), entrada = conv(), B = [bloque(false), bloque(true), bloque(true), bloque(false), bloque(true), bloque(true)], salida = conv(), A = hora.b.length;
const TOPE = 6 * D, borde = reservar(30 * 30 * TOPE), sal = reservar(784 * 4 * D);
const total = sitio * 4 + 16; if (total > mem.buffer.byteLength) mem.grow(Math.ceil((total - mem.buffer.byteLength) / 65536));
F = new Float32Array(mem.buffer); lista.forEach(m => m.pon());

function convolucion(x, l, c, relu) {
  const e = c.entra, ancho = l + 2, { W, b } = c, m = W.m, kk = Math.ceil(e / 4) * 4; F.fill(0, borde, borde + ancho * ancho * kk);
  for (let i = 0; i < l; i++) for (let j = 0; j < l; j++) for (let k = 0, o = borde + ((i + 1) * ancho + j + 1) * kk, p = (i * l + j) * e; k < e; k++) { const v = x[p + k]; F[o + k] = relu && v < 0 ? 0 : v; }
  F.fill(0, sal, sal + l * l * m);
  if (e % 4) { for (let q = 0; q < l * l; q++) for (let v = 0; v < 9; v++) { const a = F[borde + ((Math.floor(q / l) + Math.floor(v / 3)) * ancho + q % l + v % 3) * kk]; for (let s = 0; s < m; s++) F[sal + q * m + s] += a * F[W.i + v * m + s]; } }
  else for (let v = 0; v < 9; v++) for (let i = 0; i < l; i++) gemm(4 * (borde + ((i + Math.floor(v / 3)) * ancho + v % 3) * kk), 4 * kk, 4, 4 * (W.i + v * e * m), 4 * (sal + i * l * m), l, e, 4 * m);
  const s = b.length, y = new Float32Array(l * l * s); for (let i = 0; i < l * l; i++) for (let j = 0; j < s; j++) y[i * s + j] = F[sal + i * m + j] + b[j]; return y;
}
function pasar(q, x, l, aviso) {
  const h = convolucion(x, l, q.c1), s = q.c1.b.length, av = new Float32Array(s); for (let j = 0; j < s; j++) { av[j] = q.aviso.b[j]; for (let i = 0; i < A; i++) av[j] += aviso[i] * q.aviso.W[i * s + j]; }
  for (let i = 0; i < h.length; i++) h[i] = Math.max(0, h[i]) + av[i % s];
  const y = convolucion(h, l, q.c2, true); if (!q.atajo) { for (let i = 0; i < y.length; i++) y[i] += x[i]; return y; }
  F.set(x, borde); F.fill(0, sal, sal + l * l * s); gemm(4 * borde, 4 * q.atajo.k, 4, 4 * q.atajo.i, 4 * sal, l * l, q.atajo.k, 4 * s); for (let i = 0; i < y.length; i++) y[i] += F[sal + i]; return y;
}
const bajar = (x, l) => { const c = x.length / l / l, m = l / 2, y = new Float32Array(m * m * c); for (let i = 0; i < l; i++) for (let j = 0; j < l; j++) for (let k = 0, o = ((i >> 1) * m + (j >> 1)) * c, p = (i * l + j) * c; k < c; k++) y[o + k] += x[p + k] / 4; return y; };
// Dobla el tamaño y pega al lado lo que se guardó al bajar.
const subir = (x, l, fino) => { const c = x.length / l / l, g = 2 * l, f = fino.length / g / g, y = new Float32Array(g * g * (c + f)); for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) { const o = (i * g + j) * (c + f), p = ((i >> 1) * l + (j >> 1)) * c, q = (i * g + j) * f; for (let k = 0; k < c; k++) y[o + k] = x[p + k]; for (let k = 0; k < f; k++) y[o + c + k] = fino[q + k]; } return y; };
// Qué parte de la imagen x (784 números) cree que es ruido.
export function ruidoDe(x, t, cifra) {
  const aviso = new Float32Array(A), f = Array.from({ length: 16 }, (_, i) => (i < 8 ? Math.sin : Math.cos)(t * Math.PI * 2 ** (i % 8 - 1)));
  for (let j = 0; j < A; j++) { let s = hora.b[j] + cifras[cifra * A + j]; for (let i = 0; i < 16; i++) s += f[i] * hora.W[i * A + j]; aviso[j] = Math.max(0, s); }
  const a = pasar(B[0], convolucion(x, 28, entrada), 28, aviso), b = pasar(B[1], bajar(a, 28), 14, aviso), c = pasar(B[3], pasar(B[2], bajar(b, 14), 7, aviso), 7, aviso);
  return convolucion(pasar(B[5], subir(pasar(B[4], subir(c, 7, b), 14, aviso), 14, a), 28, aviso), 28, salida, true);
}
// Un paso: de la hora t a la hora sig. cifra puede ser una mezcla: [[3, .5], [8, .5]]. Devuelve la imagen y cómo cree que acabará.
export function paso(x, t, sig, cifra, empuje = 2) {
  const s = senal(t), r = Math.sqrt(1 - s * s), s2 = senal(sig), r2 = Math.sqrt(1 - s2 * s2), e = new Float32Array(784);
  for (const [c, p] of cifra) { const y = ruidoDe(x, t, c); for (let i = 0; i < 784; i++) e[i] += p * y[i]; }
  if (empuje !== 1) { const y = ruidoDe(x, t, CUALQUIERA); for (let i = 0; i < 784; i++) e[i] = y[i] + empuje * (e[i] - y[i]); }
  const limpia = new Float32Array(784), y = new Float32Array(784); for (let i = 0; i < 784; i++) { const l = limpia[i] = Math.min(1, Math.max(-1, (x[i] - r * e[i]) / s)); y[i] = s2 * l + r2 * (x[i] - s * l) / r; } return { x: y, limpia };
}
