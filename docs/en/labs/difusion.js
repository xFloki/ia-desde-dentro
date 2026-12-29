// Difusión en dos dimensiones. Con tan pocos puntos, el limpiador perfecto se puede calcular sin red.
import { lamina, rango, lista, boton, fila, lienzo, motor, leyenda, azar, num } from "./base.js";
const FORMAS = {
  espiral: t => { const a = 1 + 9 * t; return [.095 * a * Math.cos(a), .095 * a * Math.sin(a)]; },
  corazon: t => { const a = 6.283 * t; return [.057 * 16 * Math.sin(a) ** 3, -.057 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; },
  molino: t => { const s = t * 6; if (s < 4) { const k = Math.floor(s), u = (s - k) * .85, a = .5 + k * Math.PI / 2; return [u * Math.cos(a), -.25 + u * Math.sin(a) * .8]; } return s < 5 ? [-.12 - .13 * (s - 4), -.2 + 1.1 * (s - 4)] : [.12 + .13 * (s - 5), -.2 + 1.1 * (s - 5)]; },
};
const N = 260, PUNTOS = 130, L = lamina("difusion", "From noise to shape");
let datos, x, sigma, r, semilla = 1, dados = 0, estelas, M;
const MAX = 3, MIN = .015;
// Se dibuja encogido según el ruido, para que la nube quepa siempre en el cuadro.
const encoger = (p, s) => p.map(v => v / Math.sqrt(1 + s * s));
// Media de los datos ponderada por lo verosímil que es cada uno: lo que aprendería una red perfecta.
function limpiar([a, b], s) { let w = 0, u = 0, v = 0, m = Infinity; const d = datos.map(p => { const e = ((a - p[0]) ** 2 + (b - p[1]) ** 2) / (2 * s * s); if (e < m) m = e; return e; }); datos.forEach((p, i) => { const k = Math.exp(m - d[i]); w += k; u += k * p[0]; v += k * p[1]; }); return [u / w, v / w]; }
const V = lienzo(L.vista, { proporcion: .8, maximo: 600, etiqueta: "Cloud of points going from noise to a shape" }, (g, W, H, T) => {
  const e = H / 3.1, X = p => W / 2 + p[0] * e, Y = p => H / 2 + p[1] * e;
  if (guia.valor === "si") { g.fillStyle = T.d1; datos.forEach(p => g.fillRect(X(p) - 1.5, Y(p) - 1.5, 3, 3)); }
  g.strokeStyle = T.d3; g.lineWidth = 1.4; for (const c of estelas) { g.beginPath(); c.forEach(p => g.lineTo(X(p), Y(p))); g.stroke(); }
  g.fillStyle = T.d2; x.map(p => encoger(p, sigma)).forEach(p => { g.beginPath(); g.arc(X(p), Y(p), 3, 0, 7); g.fill(); });
});
const forma = lista("Shape", [["espiral", "Spiral"], ["corazon", "Heart"], ["molino", "Pinwheel"]], () => empezar());
const pasos = rango("Cleaning steps", { min: 1, max: 60, valor: 30, ayuda: "Fewer steps is faster, but each one takes a bigger leap." }, () => empezar());
const guia = lista("Training data", [["no", "Hidden"], ["si", "Visible"]], () => V.pintar());
const nivel = i => MAX * (MIN / MAX) ** (i / pasos.valor);
function empezar() {
  M?.parar(); r = azar(semilla); datos = Array.from({ length: PUNTOS }, (_, i) => FORMAS[forma.valor]((i + .5) / PUNTOS)); dados = 0; sigma = MAX;
  x = Array.from({ length: N }, () => [MAX * r.normal(), MAX * r.normal()]); estelas = x.slice(0, 12).map(p => [encoger(p, MAX)]); pintar();
}
function dar() {
  if (dados >= pasos.valor) return false;
  const s = nivel(dados), t = dados + 1 === pasos.valor ? 0 : nivel(dados + 1);
  x = x.map(p => { const c = limpiar(p, s); return [c[0] + (p[0] - c[0]) * t / s, c[1] + (p[1] - c[1]) * t / s]; });
  estelas.forEach((e, i) => e.push(encoger(x[i], t))); dados++; sigma = t; pintar(); return dados < pasos.valor;
}
function pintar() {
  const lejos = x.reduce((a, p) => a + Math.min(...datos.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))), 0) / N;
  L.leer(!dados ? "Everything is noise: no point knows yet where it will end up." : dados < pasos.valor ? `Step ${dados} of ${pasos.valor}. Noise level ${num(sigma)}. Average distance to the shape: ${num(lejos)}.`
    : `Finished in ${pasos.valor === 1 ? "one step" : `${pasos.valor} steps`}. Average distance to the shape: ${num(lejos, 3)}. ${pasos.valor === 1 ? "In a single leap, they all land near the average and form a blob. The distance can mislead: in the centre there is almost always some data point." : lejos > .02 ? "With so few steps, many points are left halfway." : "Here the cleaner is perfect, so every point ends up on a data point. A real network is slightly wrong, and that is why it can create new things."}`);
  V.pintar();
}
L.vista.append(leyenda([[2, "Points being cleaned"], [3, "Path of twelve of them"], [1, "Data"]]));
const quitar = boton("Remove noise", () => { if (dados >= pasos.valor) empezar(); }, true);
L.controles.append(forma.nodo, pasos.nodo, guia.nodo, fila(quitar, boton("One step", () => { M.parar(); if (dados >= pasos.valor) empezar(); dar(); }), boton("Different noise", () => { semilla++; empezar(); })));
M = motor(quitar, ["Remove noise", "Stop"], dar, 60);
empezar(); for (let i = 0; i < 22; i++) dar();
