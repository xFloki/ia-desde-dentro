// Adivina tu animal: lo mismo que proyectos/adivina-tu-animal/animal.py, para el navegador.
// Una probabilidad por animal; cada vez, la pregunta que más bits promete; cada respuesta, una multiplicación.
export const FIABLE = 0.95, SEGURO = 0.9, MAXIMO = 20;

export const bits = ps => -ps.reduce((s, p) => s + (p > 0 ? p * Math.log2(p) : 0), 0);
const redondo = x => Math.round(x * 1e12) / 1e12;

export class Adivino {
  constructor(animales, fiable = FIABLE) {
    this.nombres = Object.keys(animales);
    this.tabla = this.nombres.map(n => animales[n]);
    this.fiable = fiable;
    this.p = this.nombres.map(() => 1 / this.nombres.length);
    this.hechas = []; // [pregunta, respuesta: 1 sí, 0 no, 0.5 no sé]
  }
  probSi(v) { return v * this.fiable + (1 - v) * (1 - this.fiable); }
  ganancia(q) {
    const si = this.p.map((p, i) => p * this.probSi(this.tabla[i][q])), no = this.p.map((p, i) => p - si[i]);
    const ps = si.reduce((a, b) => a + b, 0), pn = no.reduce((a, b) => a + b, 0);
    let despues = 0;
    for (const [t, lado] of [[ps, si], [pn, no]]) if (t > 0) despues += t * bits(lado.map(x => x / t));
    return bits(this.p) - despues;
  }
  libres() { const h = new Set(this.hechas.map(([q]) => q)); return [...this.tabla[0].keys()].filter(q => !h.has(q)); }
  // Las preguntas que quedan, de la que más enseña a la que menos: [pregunta, bits]
  candidatas() { return this.libres().map(q => [q, this.ganancia(q)]).sort((a, b) => redondo(b[1]) - redondo(a[1]) || a[0] - b[0]); }
  siguiente() {
    if (!this.libres().length || Math.max(...this.p) >= SEGURO || this.hechas.length >= MAXIMO) return null;
    const [q, g] = this.candidatas()[0];
    return g > 1e-3 ? q : null;
  }
  responder(q, si) {
    this.hechas.push([q, si ? 1 : 0]);
    this.p = this.p.map((p, i) => { const v = this.probSi(this.tabla[i][q]); return p * (si ? v : 1 - v); });
    const total = this.p.reduce((a, b) => a + b, 0) || 1;
    this.p = this.p.map(x => x / total);
  }
  noSe(q) { this.hechas.push([q, 0.5]); }
  ranking(n = 5) { return this.nombres.map((x, i) => [x, this.p[i]]).sort((a, b) => redondo(b[1]) - redondo(a[1])).slice(0, n); }
}

// «un león», «una cebra», «un águila». Basta para los animales de la tabla y casi todos los que enseñes.
const EL = new Set(["panda", "koala", "gorila", "puma", "águila"]), LA = new Set(["serpiente", "liebre", "perdiz", "codorniz", "orca", "nutria"]);
export const articulo = n => (LA.has(n) || (n.endsWith("a") && !EL.has(n)) ? "una " : "un ") + n;
