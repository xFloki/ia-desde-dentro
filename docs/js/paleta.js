// k-medias de proyectos/paleta-de-tu-foto/paleta.py, en JavaScript. Da lo mismo que en Python.
export function azar(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// La foto de ejemplo: cielo, sol, mar y una barca. Devuelve [alto, ancho, píxeles RGB].
export function atardecer(ancho = 96, alto = 64) {
  const img = new Uint8Array(ancho * alto * 3);
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    const t = y / (alto * 0.62); let c;
    if (t < 1) c = [255 * t + 70 * (1 - t), 140 * t + 40 * (1 - t), 60 * t + 110 * (1 - t)];
    else { const ola = 0.5 + 0.5 * Math.sin(x * 0.7 + y * 1.9); c = [20 + ola * 20, 60 + ola * 30, 110 + ola * 40]; }
    if ((x - ancho * 0.62) ** 2 + (y - alto * 0.5) ** 2 < (alto * 0.14) ** 2) c = [255, 215, 90];
    if (alto * 0.66 < y && y < alto * 0.74 && ancho * 0.2 < x && x < ancho * 0.38 - (y - alto * 0.66)) c = [40, 25, 20];
    for (let j = 0; j < 3; j++) img[(y * ancho + x) * 3 + j] = redondear(c[j]);
  }
  return [alto, ancho, img];
}
const redondear = v => { const f = Math.floor(v), r = v - f; return r > .5 || (r === .5 && f % 2) ? f + 1 : f; }; // como numpy: al par
const d2 = (X, i, C, j) => { let s = 0; for (let c = 0; c < 3; c++) { const e = X[i * 3 + c] - C[j * 3 + c]; s += e * e; } return s; };
function empezar(X, n, k, rnd) {
  const C = new Float64Array(k * 3), i0 = Math.floor(rnd() * n); for (let c = 0; c < 3; c++) C[c] = X[i0 * 3 + c];
  const d = new Float64Array(n).fill(Infinity);
  for (let j = 1; j < k; j++) {
    for (let i = 0; i < n; i++) d[i] = Math.min(d[i], d2(X, i, C, j - 1));
    const acum = new Float64Array(n); let s = 0; for (let i = 0; i < n; i++) { s += d[i]; acum[i] = s; }
    const objetivo = rnd() * s; let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (acum[m] <= objetivo) lo = m + 1; else hi = m; }
    const e = Math.min(lo, n - 1); for (let c = 0; c < 3; c++) C[j * 3 + c] = X[e * 3 + c];
  }
  return C;
}
// Una vuelta: cada píxel al color más cercano y cada color a la media de sus píxeles.
export function vuelta(X, n, C, k) {
  const grupo = new Int32Array(n), suma = new Float64Array(k * 3), cuantos = new Int32Array(k); let error = 0;
  for (let i = 0; i < n; i++) { let mejor = 0, md = Infinity; for (let j = 0; j < k; j++) { const v = d2(X, i, C, j); if (v < md) { md = v; mejor = j; } } grupo[i] = mejor; error += md; cuantos[mejor]++; for (let c = 0; c < 3; c++) suma[mejor * 3 + c] += X[i * 3 + c]; }
  const nuevo = Float64Array.from(C); for (let j = 0; j < k; j++) if (cuantos[j]) for (let c = 0; c < 3; c++) nuevo[j * 3 + c] = suma[j * 3 + c] / cuantos[j];
  return { grupo, error: error / n, nuevo, cuantos };
}
export function* kmedias(X, k, semilla = 1, vueltas = 30) {
  const n = X.length / 3, rnd = azar(semilla); let C = empezar(X, n, k, rnd);
  for (let v = 0; v < vueltas; v++) { const r = vuelta(X, n, C, k); yield { colores: C, ...r }; if (r.nuevo.every((x, i) => x === C[i])) return; C = r.nuevo; }
}
