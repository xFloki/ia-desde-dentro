// Puntuar unas películas coloca a la persona en el mapa y, desde ahí, ordena las que no ha visto.
import { lamina, segmentos, boton, fila, lienzo, el, num, disco, leyenda } from "./base.js";
const L = lamina("recomendador", "Puntúa unas películas y mira dónde te coloca");
// Título, x (de charla a acción), y (de realidad a fantasía) y fama. Títulos y números inventados.
const PELIS = [["El último faro", -.8, -.6, .3], ["Persecución en Toledo", .9, -.5, .1], ["Dragones de sal", .7, .8, .4], ["La carta que no llegó", -.9, -.2, .2], ["Marte, ida", .4, .9, 0], ["Cocina para dos", -.6, -.9, -.2],
  ["El robo del siglo XV", .6, -.2, .3], ["Fantasmas educados", -.5, .7, .1], ["Trece asaltos", .8, -.9, .2], ["La bibliotecaria de nubes", -.8, .9, .3], ["Submarino 40", .95, -.25, -.1], ["Tardes de dominó", -1, -.8, -.3],
  ["El reino hundido", .3, .6, .2], ["Juicio en agosto", -.4, -.5, .1], ["Robots con prisa", .85, .5, -.2], ["Sueños de repuesto", -.3, .95, 0], ["Kilómetro cero", .3, -.7, -.1], ["Abuelas del espacio", -.1, .5, .3]];
const PIDE = [0, 2, 5, 6, 9, 14], notas = {}; let tu = [0, 0], orden = [];
const zona = el("div", { className: "dos" }), A = el("div"), B = el("div"); zona.append(A, B); L.vista.append(zona);
const V = lienzo(A, { proporcion: .92, maximo: 460, etiqueta: "Mapa de películas. A la derecha, acción; arriba, fantasía" }, (g, W, H, T) => {
  const X = x => W / 2 + x * W * .4, Y = y => H / 2 - y * H * .4;
  g.strokeStyle = T.linea; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 14); g.lineTo(W / 2, H - 14); g.moveTo(14, H / 2); g.lineTo(W - 14, H / 2); g.stroke();
  g.fillStyle = T.suave; g.font = "500 14px Gabarito, sans-serif"; g.textAlign = "right"; g.fillText("Acción", W - 6, H / 2 - 8); g.textAlign = "left"; g.fillText("Charla", 6, H / 2 - 8); g.fillText("Fantasía", W / 2 + 8, 16); g.fillText("Realidad", W / 2 + 8, H - 6);
  PELIS.forEach(([, x, y], i) => { const n = notas[i], top = orden.indexOf(i); g.lineWidth = 2; disco(g, X(x), Y(y), top >= 0 && top < 3 ? 12 : 8, n > 0 ? T.d3 : n < 0 ? T.d4 : top >= 0 && top < 3 ? T.marcador : T.panel, n ? null : T.fuerte); if (top >= 0 && top < 3) { g.fillStyle = "#1a1a1a"; g.textAlign = "center"; g.font = "700 14px Gabarito, sans-serif"; g.fillText(top + 1, X(x), Y(y) + 5); } });
  const m = Math.max(1, Math.hypot(...tu)); if (Math.hypot(...tu) > .02) { g.strokeStyle = T.d1; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(X(tu[0] / m), Y(tu[1] / m)); g.stroke(); }
  disco(g, X(tu[0] / m), Y(tu[1] / m), 9, T.d1); g.fillStyle = T.tinta; g.font = "700 15px Gabarito, sans-serif"; g.textAlign = tu[0] > 0 ? "right" : "left"; g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = T.panel;
  for (const f of ["strokeText", "fillText"]) g[f]("Tú", X(tu[0] / m) + (tu[0] > 0 ? -14 : 14), Y(tu[1] / m) + 5);
});
A.append(leyenda([[1, "Tú"], [3, "Te gustó"], [4, "No te gustó"]]));
B.append(el("p", { className: "rotulo", textContent: "¿Te gustaron? Deja sin marcar las que no has visto" }));
const mandos = PIDE.map(i => { // volver a pulsar la opción marcada la quita
  const g = el("div", { className: "segmentos" }), botones = [[1, "Sí"], [-1, "No"]].map(([v, t]) => boton(t, () => { notas[i] = notas[i] === v ? 0 : v; pinta(); calcular(); }));
  const pinta = () => botones.forEach((b, k) => b.setAttribute("aria-pressed", notas[i] === (k ? -1 : 1)));
  g.setAttribute("role", "group"); g.setAttribute("aria-label", PELIS[i][0]); g.append(...botones); pinta();
  B.append(el("div", { className: "peli" }, el("span", { textContent: PELIS[i][0] }), g)); return pinta;
});
const modo = segmentos("Cómo ordena", [["vector", "Tu vector · película"], ["fama", "Las más populares"]], "vector", () => calcular());
const ul = el("ol", { className: "recomendadas" }); B.append(el("p", { className: "rotulo", textContent: "Lo que te recomienda" }), ul);
function calcular() {
  // El vector que mejor explica tus notas, con un freno para no exagerar: (QᵀQ + freno) p = Qᵀr
  let a = .4, b = 0, d = .4, u = 0, v = 0; const vistas = PIDE.filter(i => notas[i]);
  for (const i of vistas) { const [, x, y, f] = PELIS[i], r = notas[i] - f * .3; a += x * x; b += x * y; d += y * y; u += x * r; v += y * r; }
  const D = a * d - b * b; tu = [(d * u - b * v) / D, (a * v - b * u) / D];
  const nota = i => modo.valor === "fama" ? PELIS[i][3] : tu[0] * PELIS[i][1] + tu[1] * PELIS[i][2] + PELIS[i][3] * .3;
  orden = PELIS.map((_, i) => i).filter(i => !PIDE.includes(i)).sort((p, q) => nota(q) - nota(p));
  ul.replaceChildren(...orden.slice(0, 3).map(i => el("li", {}, el("b", { textContent: PELIS[i][0] }), ` ${num(nota(i)).replace("-", "−")}`)));
  const lado = [tu[0] > .25 ? "la acción" : tu[0] < -.25 ? "las historias de personajes" : "", tu[1] > .25 ? "la fantasía" : tu[1] < -.25 ? "lo realista" : ""].filter(Boolean).join(" y ");
  L.leer(!vistas.length ? "Aún no sabe nada de ti, así que solo puede enseñarte lo más popular. Es el arranque en frío." : modo.valor === "fama" ? "Lo popular es igual para todo el mundo: tus notas no cambian la lista." : lado ? `Con ${vistas.length === 1 ? "una sola nota" : vistas.length + " notas"} te coloca hacia ${lado}. Recomienda lo que apunta en tu misma dirección.` : "Tus notas tiran hacia lados contrarios, y el vector se queda cerca del centro. Con dos números no puede explicar tu gusto.");
  V.pintar();
}
const ejemplo = v => { PIDE.forEach((i, k) => { notas[i] = v[k]; mandos[k](); }); calcular(); };
L.controles.append(el("div", { className: "control ancho-total" }, "Cómo ordena", modo.nodo), fila(boton("Ejemplo: acción y fantasía", () => ejemplo([-1, 1, -1, 0, 1, 1]), true), boton("Ejemplo: le gusta todo", () => ejemplo([1, 1, 1, 1, 1, 1])), boton("Borrar mis notas", () => ejemplo([0, 0, 0, 0, 0, 0]))));
calcular();
