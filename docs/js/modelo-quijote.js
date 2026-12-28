// Modelo de n-gramas de letras con suavizado de Witten-Bell. Sustituible por el GPT:
// basta con otro módulo que exporte distribucion(contexto) → [[letra, probabilidad], …] de mayor a menor.
import crudo from "../datos/quijote-ngramas.js";
const ORDEN = crudo.split("\n\n").map(bloque => {
  const tabla = new Map();
  for (const linea of bloque.split("\n")) {
    const [ctx, suma, tipos, letras, cuentas] = linea.split("\t");
    tabla.set(ctx, { suma: parseInt(suma, 36), tipos: parseInt(tipos, 36), letras: [...letras], cuentas: cuentas.split(",").map(x => parseInt(x, 36)) });
  }
  return tabla;
});
export const VOCABULARIO = ORDEN[0].get("").letras;
export function distribucion(contexto) {
  let p = new Map(VOCABULARIO.map(l => [l, 1 / VOCABULARIO.length]));
  for (let n = 0; n < ORDEN.length; n++) {
    if (contexto.length < n) break;
    const e = ORDEN[n].get(n ? contexto.slice(-n) : "");
    if (!e) break;
    const q = new Map();
    for (const [l, v] of p) q.set(l, e.tipos * v / (e.suma + e.tipos));
    e.letras.forEach((l, i) => q.set(l, q.get(l) + e.cuentas[i] / (e.suma + e.tipos)));
    p = q;
  }
  const total = [...p.values()].reduce((a, b) => a + b, 0);
  return [...p].map(([l, v]) => [l, v / total]).sort((a, b) => b[1] - a[1]);
}
// Temperatura y recortes, en el orden habitual: temperatura, top-k, top-p y renormalizar.
export function ajustar(dist, { temperatura = 1, topK = Infinity, topP = 1 } = {}) {
  const w = dist.map(([, p]) => Math.pow(p, 1 / temperatura));
  const z = w.reduce((a, b) => a + b, 0);
  let acum = 0;
  const filas = dist.map(([letra, original], i) => {
    const caliente = w[i] / z;
    const dentro = i < topK && (acum < topP || i === 0);
    acum += caliente;
    return { letra, original, caliente, dentro };
  });
  const vivo = filas.reduce((a, f) => a + (f.dentro ? f.caliente : 0), 0);
  for (const f of filas) f.final = f.dentro ? f.caliente / vivo : 0;
  return filas;
}
export function sortear(filas, azar = Math.random) {
  let r = azar();
  for (const f of filas) { r -= f.final; if (r <= 0 && f.dentro) return f.letra; }
  return filas[0].letra;
}
// Generador con semilla, para que los ejemplos sean repetibles.
export function semilla(s) {
  return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export function escribir(inicio, n, ajustes, azar) {
  let t = inicio;
  for (let i = 0; i < n; i++) t += sortear(ajustar(distribucion(t), ajustes), azar);
  return t;
}
export const visible = l => l === " " ? "espacio" : l;
