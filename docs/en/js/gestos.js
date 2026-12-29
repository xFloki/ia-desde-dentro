// Los rasgos y la cabeza de proyectos/ensena-tus-gestos, en JavaScript.
export const LADO = 48, CELDAS = 6, RUMBOS = 8;
// foto: 48 × 48 grises de 0 a 1. Cuánto borde hay en cada zona y en cada una de ocho direcciones.
export function rasgos(foto) {
  const z = new Float64Array(CELDAS * CELDAS * RUMBOS), k = LADO / CELDAS;
  for (let i = 0; i < LADO; i++) for (let j = 0; j < LADO; j++) {
    const p = i * LADO + j, dx = j && j < LADO - 1 ? foto[p + 1] - foto[p - 1] : 0, dy = i && i < LADO - 1 ? foto[p + LADO] - foto[p - LADO] : 0, f = Math.hypot(dx, dy); if (!f) continue;
    let r = Math.atan2(dy, dx); if (r < 0) r += Math.PI; if (r >= Math.PI) r -= Math.PI; r *= RUMBOS / Math.PI; const a = Math.floor(r), o = (Math.floor(i / k) * CELDAS + Math.floor(j / k)) * RUMBOS;
    z[o + a % RUMBOS] += f * (1 - r + a); z[o + (a + 1) % RUMBOS] += f * (r - a);
  }
  let n = 0; for (let i = 0; i < z.length; i++) { n += z[i]; z[i] = Math.sqrt(z[i]); } n = Math.max(Math.sqrt(n), 1e-6); return z.map(v => v / n);
}
const softmax = z => { const m = Math.max(...z), p = z.map(v => Math.exp(v - m)), t = p.reduce((a, b) => a + b, 0); return p.map(v => v / t); };
// Regresión logística, desde cero en un instante. ejemplos: [[rasgos, clase], …]
export class Cabeza {
  constructor(ejemplos, clases, { pasos = 200, ritmo = 5, freno = 1e-3 } = {}) {
    const d = ejemplos[0][0].length, n = ejemplos.length, cuenta = Array(clases).fill(0); ejemplos.forEach(([, y]) => cuenta[y]++); const hay = cuenta.filter(Boolean).length;
    this.media = new Float64Array(d); for (const [x] of ejemplos) for (let i = 0; i < d; i++) this.media[i] += x[i] / n;
    const X = ejemplos.map(([x]) => x.map((v, i) => v - this.media[i])); this.W = Array.from({ length: clases }, () => new Float64Array(d)); this.b = Array(clases).fill(0);
    for (let paso = 0; paso < pasos; paso++) {
      const g = this.W.map(() => new Float64Array(d)), gb = Array(clases).fill(0);
      X.forEach((x, e) => { const y = ejemplos[e][1], p = this.#notas(x); for (let c = 0; c < clases; c++) { const v = (p[c] - (c === y)) / cuenta[y] / hay; gb[c] += v; for (let i = 0; i < d; i++) g[c][i] += v * x[i]; } });
      for (let c = 0; c < clases; c++) { this.b[c] -= ritmo * gb[c]; for (let i = 0; i < d; i++) this.W[c][i] -= ritmo * (g[c][i] + freno * this.W[c][i]); }
    }
  }
  #notas(x) { return softmax(this.W.map((w, c) => { let s = this.b[c]; for (let i = 0; i < x.length; i++) s += w[i] * x[i]; return s; })); }
  probabilidades(x) { return this.#notas(x.map((v, i) => v - this.media[i])); }
}
