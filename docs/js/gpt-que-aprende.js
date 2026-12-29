// Un GPT que se entrena en el navegador: hacia delante, hacia atrás y Adam, escritos a mano.
// La única pieza que no es JavaScript multiplica matrices con cuatro números a la vez (herramientas/wasm/multiplicar.wat).
const WASM = "AGFzbQEAAAABDAFgCH9/f39/f39/AAMCAQAFAwEAAQcOAgNtZW0CAARnZW1tAAAKkQIBjgICCX8EewNAIAAhCCADIQkgBiEKA0AgCP0JAgAhESAIIAJqIQggCP0JAgAhEiAIIAJqIQggCP0JAgAhEyAIIAJqIQggCP0JAgAhFCAIIAJqIQggCSEMIAwgB2ohDSANIAdqIQ4gDiAHaiEPIA8gB2ohCSAEIRAgBCAHaiELA0AgECAQ/QAEACARIAz9AAQA/eYBIBIgDf0ABAD95gH95AEgEyAO/QAEAP3mASAUIA/9AAQA/eYB/eQB/eQB/eQB/QsEACAMQRBqIQwgDUEQaiENIA5BEGohDiAPQRBqIQ8gEEEQaiIQIAtJDQALIApBBGsiCg0ACyAAIAFqIQAgBCAHaiEEIAVBAWsiBQ0ACws=";
const { instance } = await WebAssembly.instantiate(Uint8Array.from(atob(WASM), c => c.charCodeAt(0)));
const { mem, gemm } = instance.exports;

export class GPT {
  // letras: vocabulario. d: tamaño del vector. T: letras de contexto. B: trozos de texto por paso.
  constructor(letras, { d = 64, capas = 3, cabezas = 4, T = 64, B = 16, semilla = 1 } = {}) {
    this.letras = letras; this.codigo = new Map(letras.map((c, i) => [c, i]));
    const V = Math.ceil(letras.length / 4) * 4, N = B * T;
    Object.assign(this, { d, capas, cabezas, T, B, V, paso: 0, s: semilla });
    // Primero los pesos, todos seguidos, y después el espacio de trabajo.
    const formas = [["E", V, d], ["P", T, d]];
    for (let c = 0; c < capas; c++) formas.push([`A${c}`, d, 3 * d], [`O${c}`, d, d], [`F${c}`, d, 4 * d], [`G${c}`, 4 * d, d]);
    formas.push(["S", d, V]);
    const pesos = formas.reduce((a, [, n, m]) => a + n * m, 0);
    const trabajo = [["dentro", N, d], ...Array.from({ length: capas }, (_, c) => [[`n1${c}`, N, d], [`e1${c}`, N, 1], [`q${c}`, N, 3 * d], [`at${c}`, B * cabezas * T, T], [`o${c}`, N, d], [`n2${c}`, N, d], [`e2${c}`, N, 1], [`h${c}`, N, 4 * d]]).flat(),
      ["nf", N, d], ["ef", N, 1], ["y", N, V], ["dx", N, d], ["dn", N, d], ["dq", N, 3 * d], ["dh", N, 4 * d], ["do", N, d], ["tr", 4 * d, Math.max(3 * d, 4 * d, V)],
      ["u1", T, T], ["u2", T, T], ["u3", T, T], ["u4", T, T], ["u5", T, T], ["u6", T, T]];
    const total = 16 + 4 * (4 * pesos + trabajo.reduce((a, [, n, m]) => a + n * m + 4, 0));
    const faltan = Math.ceil((total - mem.buffer.byteLength) / 65536); if (faltan > 0) mem.grow(faltan);
    const F = this.F = new Float32Array(mem.buffer); let i = 4;
    this.w = {}; this.g = {}; this.t = {};
    const poner = (donde, lista, junto) => { for (const [k, n, m] of lista) { donde[k] = F.subarray(i, i + n * m); i += n * m; if (!junto) i = Math.ceil(i / 4) * 4; } };
    const base = i; poner(this.w, formas, true); const gr = i; poner(this.g, formas, true); poner(this.t, trabajo);
    this.W = F.subarray(base, base + pesos); this.GR = F.subarray(gr, gr + pesos); this.m1 = new Float32Array(pesos); this.m2 = new Float32Array(pesos); this.pesos = pesos;
    this.W.fill(0);
    for (const [k, n, m] of formas) { const e = k === "S" ? 0 : k[0] === "O" || k[0] === "G" ? .5 / Math.sqrt(n * capas) : k === "E" || k === "P" ? .5 : 1 / Math.sqrt(n), w = this.w[k]; for (let j = 0; j < w.length; j++) w[j] = e * this.normal(); }
  }
  azar() { this.s = this.s + 0x6D2B79F5 | 0; let t = Math.imul(this.s ^ this.s >>> 15, 1 | this.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  normal() { return Math.sqrt(-2 * Math.log(1 - this.azar())) * Math.cos(2 * Math.PI * this.azar()); }
  codificar(texto) { return Uint16Array.from([...texto].filter(c => this.codigo.has(c)), c => this.codigo.get(c)); }

  // C += A·B, con A (n×k) o su traspuesta, y B (k×m).
  por(A, B, C, n, k, m, trasp = false) { gemm(A.byteOffset, trasp ? 4 : 4 * k, trasp ? 4 * n : 4, B.byteOffset, C.byteOffset, n, k, 4 * m); }
  girar(A, n, m) { const R = this.t.tr; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) R[j * n + i] = A[i * m + j]; return R; } // traspuesta de una matriz n×m
  normar(x, y, e, n) { const { d } = this; for (let i = 0; i < n; i++) { let s = 1e-6; const o = i * d; for (let j = 0; j < d; j++) s += x[o + j] * x[o + j] / d; s = e[i] = 1 / Math.sqrt(s); for (let j = 0; j < d; j++) y[o + j] = x[o + j] * s; } }
  desnormar(y, e, dy, dx, n) { const { d } = this; for (let i = 0; i < n; i++) { let s = 0; const o = i * d; for (let j = 0; j < d; j++) s += dy[o + j] * y[o + j] / d; for (let j = 0; j < d; j++) dx[o + j] += e[i] * (dy[o + j] - s * y[o + j]); } }

  // ids: B filas de T letras. Devuelve las notas de cada letra siguiente.
  delante(ids, B = this.B, T = this.T) {
    const { d, V, capas, cabezas: H, w, t } = this, N = B * T, x = t.dentro, r = d / H;
    for (let i = 0; i < N; i++) for (let j = 0, a = ids[i] * d, b = (i % T) * d; j < d; j++) x[i * d + j] = w.E[a + j] + w.P[b + j];
    for (let c = 0; c < capas; c++) {
      this.normar(x, t["n1" + c], t["e1" + c], N);
      const q = t["q" + c].fill(0), o = t["o" + c].fill(0), at = t["at" + c]; this.por(t["n1" + c], w["A" + c], q, N, d, 3 * d);
      for (let b = 0; b < B; b++) for (let h = 0; h < H; h++) {
        const { u1: Q, u2: K, u3: Z, u4: R } = t, A = at.subarray((b * H + h) * T * T, (b * H + h + 1) * T * T).fill(0);
        for (let i = 0; i < T; i++) { const f = (b * T + i) * 3 * d + h * r; for (let j = 0; j < r; j++) { Q[i * r + j] = q[f + j]; K[j * T + i] = q[f + d + j]; Z[i * r + j] = q[f + 2 * d + j]; } }
        this.por(Q, K, A, T, r, T);
        for (let i = 0, e = 1 / Math.sqrt(r); i < T; i++) { let m = -Infinity, s = 0; const f = i * T; for (let j = 0; j <= i; j++) m = Math.max(m, A[f + j]); for (let j = 0; j <= i; j++) s += A[f + j] = Math.exp((A[f + j] - m) * e); for (let j = 0; j < T; j++) A[f + j] = j <= i ? A[f + j] / s : 0; }
        R.fill(0); this.por(A, Z, R, T, T, r);
        for (let i = 0; i < T; i++) for (let j = 0, f = (b * T + i) * d + h * r; j < r; j++) o[f + j] = R[i * r + j];
      }
      this.por(o, w["O" + c], x, N, d, d);
      this.normar(x, t["n2" + c], t["e2" + c], N);
      const h = t["h" + c].fill(0); this.por(t["n2" + c], w["F" + c], h, N, d, 4 * d);
      for (let i = 0; i < N * 4 * d; i++) if (h[i] < 0) h[i] = 0;
      this.por(h, w["G" + c], x, N, 4 * d, d);
    }
    this.normar(x, t.nf, t.ef, N); this.por(t.nf, w.S, t.y.fill(0), N, d, V);
    return t.y;
  }
  // Sorpresa media en las letras que de verdad venían. Deja en y el gradiente (probabilidad − realidad).
  perdida(ids, siguientes) {
    const y = this.delante(ids), { V } = this, N = this.B * this.T; let total = 0;
    for (let i = 0; i < N; i++) { const f = i * V; let m = -Infinity, s = 0; for (let j = 0; j < V; j++) m = Math.max(m, y[f + j]); for (let j = 0; j < V; j++) s += y[f + j] = Math.exp(y[f + j] - m); for (let j = 0; j < V; j++) y[f + j] /= s; total -= Math.log(y[f + siguientes[i]] + 1e-12); for (let j = 0; j < V; j++) y[f + j] /= N; y[f + siguientes[i]] -= 1 / N; }
    return total / N;
  }
  atras(ids) {
    const { d, V, B, T, capas, cabezas: H, w, g, t } = this, N = B * T, r = d / H, { dx, dn, dq, dh } = t, dO = t.do;
    this.GR.fill(0); dx.fill(0);
    this.por(t.nf, t.y, g.S, d, N, V, true); this.por(t.y, this.girar(w.S, d, V), dn.fill(0), N, V, d); this.desnormar(t.nf, t.ef, dn, dx, N);
    for (let c = capas - 1; c >= 0; c--) {
      const h = t["h" + c]; this.por(h, dx, g["G" + c], 4 * d, N, d, true); this.por(dx, this.girar(w["G" + c], 4 * d, d), dh.fill(0), N, d, 4 * d);
      for (let i = 0; i < N * 4 * d; i++) if (h[i] <= 0) dh[i] = 0;
      this.por(t["n2" + c], dh, g["F" + c], d, N, 4 * d, true); this.por(dh, this.girar(w["F" + c], d, 4 * d), dn.fill(0), N, 4 * d, d); this.desnormar(t["n2" + c], t["e2" + c], dn, dx, N);
      this.por(t["o" + c], dx, g["O" + c], d, N, d, true); this.por(dx, this.girar(w["O" + c], d, d), dO.fill(0), N, d, d);
      const q = t["q" + c], at = t["at" + c], e = 1 / Math.sqrt(r);
      for (let b = 0; b < B; b++) for (let k = 0; k < H; k++) {
        const { u1: Q, u2: K, u3: Z, u4: R, u5: S, u6: X } = t, A = at.subarray((b * H + k) * T * T, (b * H + k + 1) * T * T);
        for (let i = 0; i < T; i++) { const f = (b * T + i) * 3 * d + k * r, u = (b * T + i) * d + k * r; for (let j = 0; j < r; j++) { Q[i * r + j] = q[f + j]; K[i * r + j] = q[f + d + j]; Z[j * T + i] = q[f + 2 * d + j]; R[i * r + j] = dO[u + j]; } }
        const sacar = donde => { for (let i = 0; i < T; i++) for (let j = 0, f = (b * T + i) * 3 * d + donde * d + k * r; j < r; j++) dq[f + j] = X[i * r + j]; };
        this.por(A, R, X.fill(0), T, T, r, true); sacar(2);                       // valores
        this.por(R, Z, S.fill(0), T, r, T);                                       // cuánto habría que cambiar cada mirada
        for (let i = 0; i < T; i++) { let s = 0; const f = i * T; for (let j = 0; j <= i; j++) s += S[f + j] * A[f + j]; for (let j = 0; j < T; j++) S[f + j] = j <= i ? A[f + j] * (S[f + j] - s) * e : 0; }
        this.por(S, K, X.fill(0), T, T, r); sacar(0); this.por(S, Q, X.fill(0), T, T, r, true); sacar(1);
      }
      this.por(t["n1" + c], dq, g["A" + c], d, N, 3 * d, true); this.por(dq, this.girar(w["A" + c], d, 3 * d), dn.fill(0), N, 3 * d, d); this.desnormar(t["n1" + c], t["e1" + c], dn, dx, N);
    }
    for (let i = 0; i < N; i++) for (let j = 0, a = ids[i] * d, b = (i % T) * d; j < d; j++) { g.E[a + j] += dx[i * d + j]; g.P[b + j] += dx[i * d + j]; }
  }
  trozos(datos, desde = 0, hasta = datos.length) {
    const { B, T } = this, x = new Uint16Array(B * T), y = new Uint16Array(B * T);
    for (let b = 0; b < B; b++) { const i = desde + Math.floor(this.azar() * (hasta - desde - T - 1)); x.set(datos.subarray(i, i + T), b * T); y.set(datos.subarray(i + 1, i + T + 1), b * T); }
    return [x, y];
  }
  // Un paso de Adam con un puñado de trozos al azar.
  aprender(datos, ritmo = 3e-3) {
    const [x, y] = this.trozos(datos), nota = this.perdida(x, y); this.atras(x);
    const { W, GR, m1, m2 } = this, t = ++this.paso, lr = ritmo * Math.min(1, t / 40) / (1 - .9 ** t), c2 = 1 / (1 - .99 ** t); let n = 0;
    for (let i = 0; i < GR.length; i++) n += GR[i] * GR[i]; const tope = Math.min(1, 1 / Math.sqrt(n));
    for (let i = 0; i < W.length; i++) { const g = GR[i] * tope; m1[i] = .9 * m1[i] + .1 * g; m2[i] = .99 * m2[i] + .01 * g * g; W[i] -= lr * m1[i] / (Math.sqrt(m2[i] * c2) + 1e-8); }
    return nota;
  }
  examinar(datos, veces = 4) { const s = this.s; this.s = 7; let n = 0; for (let i = 0; i < veces; i++) n += this.perdida(...this.trozos(datos)); this.s = s; return n / veces; } // siempre los mismos trozos
  // Continúa un texto letra a letra.
  *escribir(principio, cuantas, temperatura = .7) {
    const { T, V } = this, ids = [...this.codificar(principio)]; if (!ids.length) ids.push(0);
    while (cuantas-- > 0) {
      const v = ids.slice(-T), n = v.length, x = new Uint16Array(Math.ceil(n / 4) * 4); x.set(v);
      const y = this.delante(x, 1, x.length).subarray((n - 1) * V, (n - 1) * V + this.letras.length); let m = Math.max(...y), s = 0; const p = Array.from(y, z => { z = Math.exp((z - m) / temperatura); s += z; return z; });
      let a = this.azar() * s, k = 0; while ((a -= p[k]) > 0 && k < p.length - 1) k++;
      ids.push(k); yield this.letras[k];
    }
  }
}
// El rival: contar qué letra sale detrás de cada pareja de letras.
export function contar(datos, examen, V, atras = 2) {
  const n = V ** atras, C = new Float32Array(n * V).fill(.05), clave = (d, i) => { let k = 0; for (let j = atras; j > 0; j--) k = k * V + d[i - j]; return k; };
  for (let i = atras; i < datos.length; i++) C[clave(datos, i) * V + datos[i]]++;
  const S = new Float32Array(n); for (let i = 0; i < C.length; i++) S[Math.floor(i / V)] += C[i];
  let s = 0; for (let i = atras; i < examen.length; i++) { const k = clave(examen, i); s -= Math.log(C[k * V + examen[i]] / S[k]); }
  return s / (examen.length - atras);
}
