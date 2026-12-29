// Los coches de proyectos/coche-que-aprende, en JavaScript: mismo mundo, misma red y misma evolución.
export const ANCHO = 1.6, ALTO = 1, MITAD = .05, ALCANCE = .35, RAYOS = [-1.4, -.8, -.35, 0, .35, .8, 1.4], VMAX = .014, PASOS = 500, HITOS = 240;
const CELDA = .005, W = 320, H = 200, TROZOS = 24, E = RAYOS.length + 1, O = 8, S = 2; export const GENES = (E + 1) * O + (O + 1) * S;
export const PUNTOS = {
  ovalo: [[.3, .25], [.8, .14], [1.3, .25], [1.45, .5], [1.3, .75], [.8, .86], [.3, .75], [.15, .5]],
  habichuela: [[.2, .2], [.7, .12], [1.3, .15], [1.47, .4], [1.2, .6], [.85, .5], [.6, .62], [.75, .85], [.4, .88], [.13, .6]],
  ocho: [[.15, .3], [.45, .13], [.75, .3], [.95, .55], [1.2, .45], [1.1, .2], [1.4, .13], [1.48, .55], [1.25, .86], [.8, .85], [.5, .6], [.25, .82], [.12, .6]],
  dientes: [[.12, .15], [.5, .12], [.6, .4], [.8, .45], [.9, .14], [1.3, .12], [1.48, .35], [1.2, .5], [1.47, .7], [1.3, .88], [.95, .72], [.7, .88], [.45, .65], [.2, .86], [.12, .5]],
};
export class Circuito {
  constructor(p) {
    const n = p.length, curva = []; for (let i = 0; i < n; i++) for (let k = 0; k < 40; k++) { const t = k / 40, a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n], d = p[(i + n - 1) % n]; curva.push([0, 1].map(j => .5 * (2 * a[j] + (b[j] - d[j]) * t + (2 * d[j] - 5 * a[j] + 4 * b[j] - c[j]) * t ** 2 + (3 * a[j] - d[j] - 3 * b[j] + c[j]) * t ** 3))); }
    curva.push(curva[0]); const lejos = [0]; for (let i = 1; i < curva.length; i++) lejos.push(lejos[i - 1] + Math.hypot(curva[i][0] - curva[i - 1][0], curva[i][1] - curva[i - 1][1])); this.largo = lejos.at(-1);
    this.centro = []; for (let k = 0, i = 0; k < HITOS; k++) { const s = k * this.largo / HITOS; while (lejos[i + 1] < s) i++; const f = (s - lejos[i]) / (lejos[i + 1] - lejos[i] || 1); this.centro.push([0, 1].map(j => curva[i][j] + f * (curva[i + 1][j] - curva[i][j]))); }
    this.hito = new Uint8Array(W * H); this.pista = new Uint8Array(W * H);
    for (let i = 0; i < H; i++) for (let j = 0; j < W; j++) { const x = (j + .5) * CELDA, y = (i + .5) * CELDA; let m = Infinity, q = 0; for (let k = 0; k < HITOS; k++) { const d = (x - this.centro[k][0]) ** 2 + (y - this.centro[k][1]) ** 2; if (d < m) { m = d; q = k; } } this.hito[i * W + j] = q; this.pista[i * W + j] = m < MITAD * MITAD; }
  }
  en(x, y) { const i = Math.floor(y / CELDA), j = Math.floor(x / CELDA); return i >= 0 && i < H && j >= 0 && j < W && this.pista[i * W + j] ? i * W + j : -1; }
  mirar(x, y, rumbo, k) { const c = Math.cos(rumbo + RAYOS[k]), s = Math.sin(rumbo + RAYOS[k]); for (let t = 0; t < TROZOS; t++) { const r = (t + 1) / TROZOS * ALCANCE; if (this.en(x + c * r, y + s * r) < 0) return t / TROZOS; } return 1; }
}
const entrada = new Float64Array(E), oculta = new Float64Array(O);
export class Coche {
  constructor(genes) { this.genes = genes; }
  salir(c) { const [a, b] = c.centro; Object.assign(this, { x: a[0], y: a[1], rumbo: Math.atan2(b[1] - a[1], b[0] - a[0]), v: 0, vivo: true, antes: 0, avance: 0, quieto: 0, volante: 0, pedal: 0 }); return this; }
  paso(c) {
    if (!this.vivo) return; const g = this.genes; for (let k = 0; k < RAYOS.length; k++) entrada[k] = c.mirar(this.x, this.y, this.rumbo, k); entrada[E - 1] = this.v / VMAX;
    let q = 0; for (let o = 0; o < O; o++) { let z = 0; for (let e = 0; e < E; e++) z += g[q++] * entrada[e]; oculta[o] = Math.tanh(z + g[q++]); }
    const sale = [0, 1].map(() => { let z = 0; for (let o = 0; o < O; o++) z += g[q++] * oculta[o]; return Math.tanh(z + g[q++]); }); [this.volante, this.pedal] = sale;
    this.v = Math.min(VMAX, Math.max(0, this.v + .0006 * sale[1])); this.rumbo += .09 * sale[0] * Math.min(1, this.v / .004); this.x += this.v * Math.cos(this.rumbo); this.y += this.v * Math.sin(this.rumbo);
    const i = c.en(this.x, this.y); this.quieto = this.v > .001 ? 0 : this.quieto + 1; if (i < 0) { this.vivo = false; return; }
    const d = (c.hito[i] - this.antes + 360) % 240 - 120; if (Math.abs(d) < 12) this.avance += d; this.antes = c.hito[i]; if (this.quieto >= 40) this.vivo = false;
  }
  get vueltas() { return this.avance / HITOS; }
}
export const alAzar = (n, R) => Array.from({ length: n }, () => Float64Array.from({ length: GENES }, () => R.normal()));
// Los dos mejores pasan tal cual. El resto son copias de uno de los diez mejores con algunos números cambiados.
export function criar(coches, R, cambio = .25) {
  const top = [...coches].sort((a, b) => b.avance - a.avance).slice(0, 10).map(c => c.genes);
  return coches.map((_, i) => i < 2 ? top[i] : top[Math.floor(R() * top.length)].map(g => R() < .3 ? g + cambio * R.normal() : g));
}
export function correr(genes, c, pasos = PASOS) { const k = new Coche(genes).salir(c); for (let t = 0; t < pasos && k.vivo; t++) k.paso(c); return k.vueltas; }
