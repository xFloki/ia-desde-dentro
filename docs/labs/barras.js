// Barras de probabilidad de la siguiente letra, compartidas por dos laboratorios.
import { el, num } from "./base.js";
export const visible = l => l === " " ? "espacio" : l === "\n" ? "salto" : l;
const pct = x => x < .0005 ? "0 %" : num(x * 100, x < .1 ? 1 : 0) + " %";
// filas: [{letra, original, caliente, final, dentro}]
export function barras(ul, filas, { visibles = 10, marca = true, alElegir } = {}) {
  filas = filas.slice(0, visibles);
  const max = Math.max(...filas.map(f => Math.max(f.final, f.caliente, marca ? f.original : 0)));
  while (ul.children.length < visibles) ul.append(el("li", {}, el("span", { className: "letra" }), el("span", { className: "pista-barra" }, el("i"), el("b")), el("span", { className: "valor" })));
  filas.forEach((f, i) => {
    const li = ul.children[i], [letra, pista, valor] = li.children;
    li.className = f.dentro ? "" : "fuera"; letra.textContent = visible(f.letra);
    pista.children[0].style.width = (f.dentro ? f.final : f.caliente) / max * 100 + "%";
    pista.children[1].style.width = f.original / max * 100 + "%"; pista.children[1].hidden = !marca;
    valor.textContent = f.dentro ? pct(f.final) : "fuera";
  });
}
// Temperatura y recortes, en el orden habitual: temperatura, top-k, top-p y renormalizar.
export function ajustar(dist, { temperatura = 1, topK = Infinity, topP = 1 } = {}) {
  const w = dist.map(([, p]) => Math.pow(p, 1 / temperatura)), z = w.reduce((a, b) => a + b, 0); let suma = 0;
  const filas = dist.map(([letra, original], i) => { const caliente = w[i] / z, dentro = i < topK && (suma < topP || i === 0); suma += caliente; return { letra, original, caliente, dentro }; });
  const vivo = filas.reduce((a, f) => a + (f.dentro ? f.caliente : 0), 0);
  for (const f of filas) f.final = f.dentro ? f.caliente / vivo : 0;
  return filas;
}
export function sortear(filas, azar = Math.random) { let r = azar(); for (const f of filas) if (f.dentro && (r -= f.final) <= 0) return f.letra; return filas[0].letra; }
