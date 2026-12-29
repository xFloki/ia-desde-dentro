// La red de proyectos/adivina-mi-dibujo y su forma de pintar los trazos, en JavaScript.
import { cargarPesos, densa, relu, softmax } from "./pesos.js";
const { ficha, pesos: [W1, b1, W2, b2, W3, b3, W4, b4] } = await cargarPesos("dibujos");
export const cosas = (await (await fetch(new URL("../datos/dibujos.json", import.meta.url))).json()).cosas; // [["a", "cat"], …]
// De trazos (listas de puntos [x, y]) a 28 × 28: se encaja en el recuadro y cada píxel mira a qué distancia le queda la línea.
export function pintar(trazos, grosor = .85) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const t of trazos) for (const [x, y] of t) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = 23 / Math.max(x1 - x0, y1 - y0, 1e-6), lejos = new Float32Array(784).fill(1e9), pon = ([x, y]) => [(x - (x0 + x1) / 2) * k + 13.5, (y - (y0 + y1) / 2) * k + 13.5];
  for (const t of trazos) for (let i = 0; i < Math.max(1, t.length - 1); i++) {
    const [ax, ay] = pon(t[i]), [bx, by] = pon(t[i + 1] ?? t[i]), dx = bx - ax, dy = by - ay, l = Math.max(dx * dx + dy * dy, 1e-9);
    // Solo los píxeles de alrededor: a los demás no les cambia nada.
    for (let y = Math.max(0, Math.floor(Math.min(ay, by) - 2)); y <= Math.min(27, Math.max(ay, by) + 2); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - 2)); x <= Math.min(27, Math.max(ax, bx) + 2); x++) {
      const u = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / l)), d = Math.hypot(ax + u * dx - x, ay + u * dy - y); if (d < lejos[y * 28 + x]) lejos[y * 28 + x] = d;
    }
  }
  return lejos.map(d => Math.min(1, Math.max(0, grosor + .5 - d)));
}
function convolucion(x, lado, canales, k, W, b) {
  const fuera = lado / 2, sale = b.length, y = new Float32Array(fuera * fuera * sale), v = new Float32Array(k * k * canales), m = k >> 1;
  for (let p = 0; p < fuera * fuera; p++) {
    v.fill(0); const f = (p / fuera | 0) * 2 - m, c = p % fuera * 2 - m;
    for (let i = 0; i < k * k; i++) { const a = f + (i / k | 0), d = c + i % k; if (a >= 0 && a < lado && d >= 0 && d < lado) for (let j = 0, o = (a * lado + d) * canales; j < canales; j++) v[i * canales + j] = x[o + j]; }
    y.set(relu(densa(v, W, b)), p * sale);
  }
  return y;
}
export const adivinar = imagen => softmax(densa(relu(densa(convolucion(convolucion(imagen, 28, 1, 5, W1, b1), 14, 24, 3, W2, b2), W3, b3)), W4, b4));
