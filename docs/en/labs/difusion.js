// Difusión en dos dimensiones. Con tan pocos puntos, el limpiador perfecto se puede calcular sin red.
import { lamina, rango, lista, boton, fila, lienzo, motor, leyenda, azar, num } from "./base.js";
const FORMAS = {
  espiral: t => { const a = 1 + 9 * t; return [.095 * a * Math.cos(a), .095 * a * Math.sin(a)]; },
  corazon: t => { const a = 6.283 * t; return [.057 * 16 * Math.sin(a) ** 3, -.057 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; },
  molino: t => { const s = t * 6; if (s < 4) { const k = Math.floor(s), u = (s - k) * .85, a = .5 + k * Math.PI / 2; return [u * Math.cos(a), -.25 + u * Math.sin(a) * .8]; } return s < 5 ? [-.12 - .13 * (s - 4), -.2 + 1.1 * (s - 4)] : [.12 + .13 * (s - 5), -.2 + 1.1 * (s - 5)]; },
};
const N = 260, PUNTOS = 130, L = lamina("difusion", "Del ruido a la forma");
let datos, x, sigma, r, semilla = 1, dados = 0, estelas, M;
const MAX = 3, MIN = .015;
// Se dibuja encogido según el ruido, para que la nube quepa siempre en el cuadro.
const encoger = (p, s) => p.map(v => v / Math.sqrt(1 + s * s));
// Media de los datos ponderada por lo verosímil que es cada uno: lo que aprendería una red perfecta.
function limpiar([a, b], s) { let w = 0, u = 0, v = 0, m = Infinity; const d = datos.map(p => { const e = ((a - p[0]) ** 2 + (b - p[1]) ** 2) / (2 * s * s); if (e < m) m = e; return e; }); datos.forEach((p, i) => { const k = Math.exp(m - d[i]); w += k; u += k * p[0]; v += k * p[1]; }); return [u / w, v / w]; }
const V = lienzo(L.vista, { proporcion: .8, maximo: 600, etiqueta: "Nube de puntos que pasa del ruido a una forma" }, (g, W, H, T) => {
  const e = H / 3.1, X = p => W / 2 + p[0] * e, Y = p => H / 2 + p[1] * e;
  if (guia.valor === "si") { g.fillStyle = T.d1; datos.forEach(p => g.fillRect(X(p) - 1.5, Y(p) - 1.5, 3, 3)); }
  g.strokeStyle = T.d3; g.lineWidth = 1.4; for (const c of estelas) { g.beginPath(); c.forEach(p => g.lineTo(X(p), Y(p))); g.stroke(); }
  g.fillStyle = T.d2; x.map(p => encoger(p, sigma)).forEach(p => { g.beginPath(); g.arc(X(p), Y(p), 3, 0, 7); g.fill(); });
});
const forma = lista("Forma", [["espiral", "Espiral"], ["corazon", "Corazón"], ["molino", "Molino"]], () => empezar());
const pasos = rango("Pasos de limpieza", { min: 1, max: 60, valor: 30, ayuda: "Menos pasos es más rápido, pero cada uno da un salto más grande." }, () => empezar());
const guia = lista("Datos de entrenamiento", [["no", "Ocultos"], ["si", "A la vista"]], () => V.pintar());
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
  L.leer(!dados ? "Todo es ruido: ningún punto sabe todavía dónde va a acabar." : dados < pasos.valor ? `Paso ${dados} de ${pasos.valor}. Nivel de ruido ${num(sigma)}. Distancia media a la forma: ${num(lejos)}.`
    : `Terminado en ${pasos.valor === 1 ? "un paso" : `${pasos.valor} pasos`}. Distancia media a la forma: ${num(lejos, 3)}. ${pasos.valor === 1 ? "De un salto, todos van a parar cerca de la media y forman una mancha. La distancia puede engañar: en el centro casi siempre hay algún dato." : lejos > .02 ? "Con tan pocos pasos, muchos puntos se quedan a medio camino." : "Aquí el limpiador es perfecto, así que cada punto acaba sobre un dato. Una red de verdad se equivoca un poco, y por eso puede crear cosas nuevas."}`);
  V.pintar();
}
L.vista.append(leyenda([[2, "Puntos que se limpian"], [3, "Camino de doce de ellos"], [1, "Datos"]]));
const quitar = boton("Quitar ruido", () => { if (dados >= pasos.valor) empezar(); }, true);
L.controles.append(forma.nodo, pasos.nodo, guia.nodo, fila(quitar, boton("Un paso", () => { M.parar(); if (dados >= pasos.valor) empezar(); dar(); }), boton("Otro ruido", () => { semilla++; empezar(); })));
M = motor(quitar, ["Quitar ruido", "Parar"], dar, 60);
empezar(); for (let i = 0; i < 22; i++) dar();
