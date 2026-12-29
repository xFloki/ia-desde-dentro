// El corrector de proyectos/corrige-mis-faltas/corrector.py, en JavaScript. Da lo mismo que en Python.
export const LETRAS = [..."abcdefghijklmnñopqrstuvwxyzáéíóúü"];
export const COSTE = { "spelled correctly": Math.log(0.95), "tilde": Math.log(0.1), "sounds the same": Math.log(0.05), "one letter": Math.log(0.01), "two letters": Math.log(0.0001) };
export const NUEVA = 1e-7;
export const PALABRA = /[a-záéíóúüñ]+/g;
const QUITA = { á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u", ñ: "n" };
export const sinTildes = p => p.replace(/[áéíóúüñ]/g, c => QUITA[c]);
export function sonido(p) {
  p = sinTildes(p).replaceAll("h", "").replaceAll("v", "b").replaceAll("ll", "y").replaceAll("qu", "k");
  p = p.replace(/c(?=[ei])/g, "s").replaceAll("z", "s").replaceAll("c", "k");
  return p.replace(/g(?=[ei])/g, "j");
}
export function aUnCambio(p) {
  const s = new Set(), q = [...p];
  for (let i = 0; i <= q.length; i++) {
    const a = q.slice(0, i).join(""), b = q.slice(i);
    if (b.length) s.add(a + b.slice(1).join(""));
    if (b.length > 1) s.add(a + b[1] + b[0] + b.slice(2).join(""));
    for (const c of LETRAS) { if (b.length) s.add(a + c + b.slice(1).join("")); s.add(a + c + b.join("")); }
  }
  return s;
}
export class Corrector {
  constructor(cuentas, oido = true, nueva = NUEVA) {
    this.cuentas = new Map(Object.entries(cuentas)); this.oido = oido; this.nueva = nueva; this.total = 0; this.porTildes = new Map(); this.porSonido = new Map();
    for (const w of [...this.cuentas.keys()].sort()) { this.total += this.cuentas.get(w); for (const [m, k] of [[this.porTildes, sinTildes(w)], [this.porSonido, sonido(w)]]) { if (!m.has(k)) m.set(k, []); m.get(k).push(w); } }
  }
  // [palabra, qué error sería, nota]. La nota suma lo frecuente que es la palabra y lo probable que es el error.
  candidatas(p) {
    const tipo = new Map(), uno = aUnCambio(p);
    for (const w of uno) if (this.cuentas.has(w)) tipo.set(w, "one letter");
    if (this.oido) for (const w of this.porSonido.get(sonido(p)) ?? []) tipo.set(w, "sounds the same");
    for (const w of this.porTildes.get(sinTildes(p)) ?? []) tipo.set(w, "tilde");
    if (this.cuentas.has(p)) tipo.set(p, "spelled correctly");
    if (!tipo.size && [...p].length <= 12) for (const u of uno) if ([...u].length > 1) for (const w of aUnCambio(u)) if (this.cuentas.has(w)) tipo.set(w, "two letters");
    const notas = [...tipo].map(([w, t]) => [w, t, Math.log(this.cuentas.get(w) / this.total) + COSTE[t]]);
    if (!this.cuentas.has(p) && this.nueva) notas.push([p, "new word", Math.log(this.nueva) + COSTE["spelled correctly"]]);
    // Una palabra que existe no se toca, aunque otra parecida sea más frecuente.
    const bien = x => x[1] === "spelled correctly" ? 0 : 1;
    return notas.sort((x, y) => bien(x) - bien(y) || y[2] - x[2] || (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0));
  }
  corregir(p) { const c = this.candidatas(p.toLowerCase()); return c.length ? c[0][0] : p; }
}
