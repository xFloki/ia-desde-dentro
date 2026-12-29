// Las redes del módulo 29: dos detectores y una U-Net, con sus mismos pesos. Las imágenes son de 32 × 32.
import { cargarPesos, densa } from "./pesos.js";
const { pesos } = await cargarPesos("vision");
export const LADO = 32, CLASES = ["círculo", "cuadrado", "cruz"];
let i = 0; const capa = () => ({ W: pesos[i++], b: pesos[i++] });
const detector = () => [capa(), capa(), capa(), capa(), capa()], redes = { todas: detector(), centro: detector() }, unet = [capa(), capa(), capa(), capa(), capa(), capa()];
const relu = x => { for (let k = 0; k < x.length; k++) if (x[k] < 0) x[k] = 0; return x; };
function conv(x, lado, entra, { W, b }) { // 3 × 3, con los pesos ordenados como en Python: casilla, entrada, salida
  const sale = b.length, y = new Float32Array(lado * lado * sale);
  for (let f = 0; f < lado; f++) for (let c = 0; c < lado; c++) {
    const o = (f * lado + c) * sale; for (let s = 0; s < sale; s++) y[o + s] = b[s];
    for (let k = 0; k < 9; k++) {
      const a = f + Math.floor(k / 3) - 1, d = c + k % 3 - 1; if (a < 0 || d < 0 || a >= lado || d >= lado) continue;
      for (let e = 0; e < entra; e++) { const v = x[(a * lado + d) * entra + e]; if (v) for (let s = 0, w = (k * entra + e) * sale; s < sale; s++) y[o + s] += v * W[w + s]; }
    }
  }
  return y;
}
const bajar = (x, lado, n) => { const m = lado / 2, y = new Float32Array(m * m * n); for (let p = 0; p < lado * lado; p++) { const q = (Math.floor(Math.floor(p / lado) / 2) * m + Math.floor(p % lado / 2)) * n; for (let k = 0; k < n; k++) y[q + k] += x[p * n + k] / 4; } return y; };
const subirCon = (x, lado, n, fino, m) => { const L = lado * 2, y = new Float32Array(L * L * (n + m)); for (let p = 0; p < L * L; p++) { const q = (Math.floor(Math.floor(p / L) / 2) * lado + Math.floor(p % L / 2)) * n; for (let k = 0; k < n; k++) y[p * (n + m) + k] = x[q + k]; for (let k = 0; k < m; k++) y[p * (n + m) + n + k] = fino[p * m + k]; } return y; };
// Lo que dice cada una de las 64 casillas: [hay algo, tres clases, cuatro distancias].
export function rejilla(imagen, cual) {
  const [a, b, c, d, fin] = redes[cual]; let h = relu(conv(imagen, 32, 1, a));
  h = relu(conv(bajar(h, 32, 16), 16, 16, b)); h = relu(conv(bajar(h, 16, 32), 8, 32, c)); h = relu(conv(h, 8, 32, d));
  return Array.from({ length: 64 }, (_, p) => densa(h, fin.W, fin.b, p * 32, 32));
}
export function detectar(imagen, cual, minimo) {
  return rejilla(imagen, cual).flatMap((y, p) => {
    const seguro = 1 / (1 + Math.exp(-y[0])); if (seguro < minimo) return [];
    const cx = (p % 8 + .5) * 4, cy = (Math.floor(p / 8) + .5) * 4, z = [y[1], y[2], y[3]];
    return [{ seguro, clase: z.indexOf(Math.max(...z)), caja: [cx - y[4] * 8, cy - y[5] * 8, cx + y[6] * 8, cy + y[7] * 8] }];
  });
}
export const solape = (a, b) => { const comun = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])); return comun / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - comun); };
export function sinRepetir(cajas, tope) { const quedan = []; for (const c of [...cajas].sort((a, b) => b.seguro - a.seguro)) if (quedan.every(q => solape(q.caja, c.caja) < tope)) quedan.push(c); return quedan; }
// 0 es fondo; 1, 2 y 3, las clases.
export function segmentar(imagen) {
  const [a, b, c, s1, s0, fin] = unet, h0 = relu(conv(imagen, 32, 1, a)), h1 = relu(conv(bajar(h0, 32, 12), 16, 12, b)), h2 = relu(conv(bajar(h1, 16, 24), 8, 24, c));
  const u1 = relu(conv(subirCon(h2, 8, 48, h1, 24), 16, 72, s1)), u0 = relu(conv(subirCon(u1, 16, 24, h0, 12), 32, 36, s0));
  return Uint8Array.from({ length: 1024 }, (_, p) => { const z = densa(u0, fin.W, fin.b, p * 12, 12); return z.indexOf(Math.max(...z)); });
}
