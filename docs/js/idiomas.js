// El clasificador de proyectos/adivina-el-idioma/idiomas.py, en JavaScript. Da lo mismo que en Python.
const SUAVIZADO = 0.5;
export const limpiar = t => t.normalize("NFC").toLowerCase().replace(/[^\p{L}]/gu, " ").split(/\s+/).filter(Boolean).join(" ");
export function trozos(texto) {
  const salida = [];
  for (const w of limpiar(texto).split(" ").filter(Boolean)) { const p = [..." " + w + " "]; for (const n of [1, 2, 3]) for (let i = 0; i + n <= p.length; i++) { const g = p.slice(i, i + n).join(""); if (g.trim()) salida.push(g); } }
  return salida;
}
export class Clasificador {
  constructor(cuentas) { this.cuentas = Object.fromEntries(Object.entries(cuentas).map(([i, c]) => [i, new Map(Object.entries(c))])); this.recontar(); }
  recontar() { const v = new Set(); this.total = {}; for (const [i, c] of Object.entries(this.cuentas)) { let t = 0; for (const [g, n] of c) { v.add(g); t += n; } this.total[i] = t; } this.V = v.size; this.vistos = v; }
  logp(i, g) { return Math.log(((this.cuentas[i].get(g) ?? 0) + SUAVIZADO) / (this.total[i] + SUAVIZADO * this.V)); }
  puntuar(texto) {
    const gs = trozos(texto).filter(g => this.vistos.has(g)), log = Object.keys(this.cuentas).map(i => [i, gs.reduce((s, g) => s + this.logp(i, g), 0)]);
    const tope = Math.max(...log.map(x => x[1])), z = log.map(([i, v]) => [i, Math.exp(v - tope)]), s = z.reduce((a, x) => a + x[1], 0);
    return z.map(([i, v]) => [i, v / s]).sort((a, b) => b[1] - a[1]);
  }
  pistas(texto, a, b, n = 6) {
    const aporte = new Map(); for (const g of trozos(texto)) if (this.vistos.has(g)) aporte.set(g, (aporte.get(g) ?? 0) + this.logp(a, g) - this.logp(b, g));
    return [...aporte].filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, n);
  }
  // Enseñarle una frase: se suman sus trozos a las cuentas de ese idioma.
  aprender(texto, idioma) { const c = this.cuentas[idioma]; for (const g of trozos(texto)) c.set(g, (c.get(g) ?? 0) + 1); this.recontar(); }
}
