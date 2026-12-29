// Puntuar unas películas coloca a la persona en el mapa y, desde ahí, ordena las que no ha visto.
import { lamina, segmentos, boton, fila, lienzo, el, num, disco, leyenda } from "./base.js";
const L = lamina("recomendador", "Rate a few films and see where it puts you");
// Título, x (de charla a acción), y (de realidad a fantasía) y fama. Títulos y números inventados.
const PELIS = [["The Last Lighthouse", -.8, -.6, .3], ["Chase in Toledo", .9, -.5, .1], ["Dragons of Salt", .7, .8, .4], ["The Letter That Never Came", -.9, -.2, .2], ["Mars, One Way", .4, .9, 0], ["Dinner for Two", -.6, -.9, -.2],
  ["The Heist of the 15th Century", .6, -.2, .3], ["Well-Mannered Ghosts", -.5, .7, .1], ["Thirteen Rounds", .8, -.9, .2], ["The Librarian of Clouds", -.8, .9, .3], ["Submarine 40", .95, -.25, -.1], ["Domino Afternoons", -1, -.8, -.3],
  ["The Sunken Kingdom", .3, .6, .2], ["Trial in August", -.4, -.5, .1], ["Robots in a Hurry", .85, .5, -.2], ["Spare Dreams", -.3, .95, 0], ["Kilometre Zero", .3, -.7, -.1], ["Space Grandmothers", -.1, .5, .3]];
const PIDE = [0, 2, 5, 6, 9, 14], notas = {}; let tu = [0, 0], orden = [];
const zona = el("div", { className: "dos" }), A = el("div"), B = el("div"); zona.append(A, B); L.vista.append(zona);
const V = lienzo(A, { proporcion: .92, maximo: 460, etiqueta: "Map of films. To the right, action; at the top, fantasy" }, (g, W, H, T) => {
  const X = x => W / 2 + x * W * .4, Y = y => H / 2 - y * H * .4;
  g.strokeStyle = T.linea; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 14); g.lineTo(W / 2, H - 14); g.moveTo(14, H / 2); g.lineTo(W - 14, H / 2); g.stroke();
  g.fillStyle = T.suave; g.font = "500 14px Gabarito, sans-serif"; g.textAlign = "right"; g.fillText("Action", W - 6, H / 2 - 8); g.textAlign = "left"; g.fillText("Talk", 6, H / 2 - 8); g.fillText("Fantasy", W / 2 + 8, 16); g.fillText("Reality", W / 2 + 8, H - 6);
  PELIS.forEach(([, x, y], i) => { const n = notas[i], top = orden.indexOf(i); g.lineWidth = 2; disco(g, X(x), Y(y), top >= 0 && top < 3 ? 12 : 8, n > 0 ? T.d3 : n < 0 ? T.d4 : top >= 0 && top < 3 ? T.marcador : T.panel, n ? null : T.fuerte); if (top >= 0 && top < 3) { g.fillStyle = "#1a1a1a"; g.textAlign = "center"; g.font = "700 14px Gabarito, sans-serif"; g.fillText(top + 1, X(x), Y(y) + 5); } });
  const m = Math.max(1, Math.hypot(...tu)); if (Math.hypot(...tu) > .02) { g.strokeStyle = T.d1; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(X(tu[0] / m), Y(tu[1] / m)); g.stroke(); }
  disco(g, X(tu[0] / m), Y(tu[1] / m), 9, T.d1); g.fillStyle = T.tinta; g.font = "700 15px Gabarito, sans-serif"; g.textAlign = tu[0] > 0 ? "right" : "left"; g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = T.panel;
  for (const f of ["strokeText", "fillText"]) g[f]("You", X(tu[0] / m) + (tu[0] > 0 ? -14 : 14), Y(tu[1] / m) + 5);
});
A.append(leyenda([[1, "You"], [3, "You liked it"], [4, "You did not like it"]]));
B.append(el("p", { className: "rotulo", textContent: "Did you like them? Leave the ones you have not seen unmarked" }));
const mandos = PIDE.map(i => { // volver a pulsar la opción marcada la quita
  const g = el("div", { className: "segmentos" }), botones = [[1, "Yes"], [-1, "No"]].map(([v, t]) => boton(t, () => { notas[i] = notas[i] === v ? 0 : v; pinta(); calcular(); }));
  const pinta = () => botones.forEach((b, k) => b.setAttribute("aria-pressed", notas[i] === (k ? -1 : 1)));
  g.setAttribute("role", "group"); g.setAttribute("aria-label", PELIS[i][0]); g.append(...botones); pinta();
  B.append(el("div", { className: "peli" }, el("span", { textContent: PELIS[i][0] }), g)); return pinta;
});
const modo = segmentos("How it ranks", [["vector", "Your vector · film"], ["fama", "The most popular"]], "vector", () => calcular());
const ul = el("ol", { className: "recomendadas" }); B.append(el("p", { className: "rotulo", textContent: "What it recommends to you" }), ul);
function calcular() {
  // El vector que mejor explica tus notas, con un freno para no exagerar: (QᵀQ + freno) p = Qᵀr
  let a = .4, b = 0, d = .4, u = 0, v = 0; const vistas = PIDE.filter(i => notas[i]);
  for (const i of vistas) { const [, x, y, f] = PELIS[i], r = notas[i] - f * .3; a += x * x; b += x * y; d += y * y; u += x * r; v += y * r; }
  const D = a * d - b * b; tu = [(d * u - b * v) / D, (a * v - b * u) / D];
  const nota = i => modo.valor === "fama" ? PELIS[i][3] : tu[0] * PELIS[i][1] + tu[1] * PELIS[i][2] + PELIS[i][3] * .3;
  orden = PELIS.map((_, i) => i).filter(i => !PIDE.includes(i)).sort((p, q) => nota(q) - nota(p));
  ul.replaceChildren(...orden.slice(0, 3).map(i => el("li", {}, el("b", { textContent: PELIS[i][0] }), ` ${num(nota(i)).replace("-", "−")}`)));
  const lado = [tu[0] > .25 ? "action" : tu[0] < -.25 ? "stories about characters" : "", tu[1] > .25 ? "fantasy" : tu[1] < -.25 ? "realistic things" : ""].filter(Boolean).join(" and ");
  L.leer(!vistas.length ? "It knows nothing about you yet, so it can only show you what is most popular. That is the cold start." : modo.valor === "fama" ? "What is popular is the same for everyone: your ratings do not change the list." : lado ? `With ${vistas.length === 1 ? "a single rating" : vistas.length + " ratings"} it places you towards ${lado}. It recommends whatever points in the same direction as you.` : "Your ratings pull in opposite directions, and the vector stays near the centre. With two numbers it cannot explain your taste.");
  V.pintar();
}
const ejemplo = v => { PIDE.forEach((i, k) => { notas[i] = v[k]; mandos[k](); }); calcular(); };
L.controles.append(el("div", { className: "control ancho-total" }, "How it ranks", modo.nodo), fila(boton("Example: action and fantasy", () => ejemplo([-1, 1, -1, 0, 1, 1]), true), boton("Example: likes everything", () => ejemplo([1, 1, 1, 1, 1, 1])), boton("Clear my ratings", () => ejemplo([0, 0, 0, 0, 0, 0]))));
calcular();
