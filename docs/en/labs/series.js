// Predecir las ventas de una panadería, mover la fecha del examen y cambiar el mundo a mitad.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, el, num, pct, leyenda } from "./base.js";
const L = lamina("series", "Predict the next two weeks");
const DIAS = 182, H = 14; let semilla = 3, y = [];
const METODOS = {
  semana: p => Array.from({ length: H }, (_, i) => p[p.length - 7 + i % 7]),
  media: p => Array.from({ length: H }, (_, i) => [1, 2, 3, 4].reduce((s, k) => s + p[p.length - 7 * k + i % 7], 0) / 4),
  suave: p => {
    let nivel = p.slice(0, 28).reduce((a, b) => a + b) / 28; const a = alfa.valor, dia = Array.from({ length: 7 }, (_, d) => [0, 1, 2, 3].reduce((s, k) => s + p[d + 7 * k], 0) / 4 / nivel);
    p.forEach((v, t) => { const antes = nivel; nivel += a * (v / dia[t % 7] - nivel); dia[t % 7] += .15 * (v / antes - dia[t % 7]); });
    return Array.from({ length: H }, (_, i) => nivel * dia[(p.length + i) % 7]);
  },
};
const cual = segmentos("Method", [["semana", "Repeat last week"], ["media", "Average of four weeks"], ["suave", "Exponential smoothing"]], "semana", () => ver());
const alfa = rango("Weight of the latest data (α)", { min: .02, max: .9, paso: .02, valor: .16, formato: v => num(v) }, () => ver());
const corte = rango("Last day it knows", { min: 56, max: DIAS - H, valor: 112, formato: v => "day " + v }, () => ver());
const mundo = segmentos("What happens on day 120", [["no", "Nothing"], ["si", "Another bakery opens across the street"]], "no", () => { crear(); ver(); });
function crear() { const R = azar(semilla); let r = 0; y = Array.from({ length: DIAS }, (_, t) => { r = .6 * r + R.normal() * .05; return 200 * (1 + .0006 * t) * [.85, .8, .85, .95, 1.1, 1.35, 1.1][t % 7] * (1 + r) * (mundo.valor === "si" && t >= 120 ? .65 : 1); }); }
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .75 : .42, maximo: 760, etiqueta: "Daily sales, with the two-week prediction and what really happened" }, (g, W, A, T) => {
  const n = innerWidth < 640 ? 42 : 70, c = corte.valor, desde = Math.max(0, Math.min(c - n + H + 7, DIAS - n)), X = t => 34 + (t - desde) / (n - 1) * (W - 42), Y = v => A - 26 - v / 340 * (A - 40);
  g.font = "500 13px Gabarito, sans-serif"; g.fillStyle = T.suave; g.strokeStyle = T.linea; g.lineWidth = 1; g.textAlign = "right";
  for (const v of [0, 100, 200, 300]) { g.beginPath(); g.moveTo(34, Y(v)); g.lineTo(W - 8, Y(v)); g.stroke(); g.fillText(v, 28, Y(v) + 4); }
  g.fillStyle = T.panel2; g.fillRect(X(c - .5), 8, X(c + H - .5) - X(c - .5), Y(0) - 8);
  g.fillStyle = T.suave; g.textAlign = "center"; for (let t = Math.ceil(desde / 14) * 14; t < desde + n; t += 14) g.fillText("day " + t, Math.max(X(t), 50), A - 8);
  const linea = (puntos, color, raya = []) => { g.strokeStyle = color; g.lineWidth = 3; g.setLineDash(raya); g.lineJoin = "round"; g.beginPath(); puntos.forEach(([t, v]) => g.lineTo(X(t), Y(v))); g.stroke(); g.setLineDash([]); };
  linea(y.slice(desde, c).map((v, i) => [desde + i, v]), T.tinta); linea(y.slice(c - 1, c + H).map((v, i) => [c - 1 + i, v]), T.tinta, [2, 6]);
  linea([[c - 1, y[c - 1]], ...METODOS[cual.valor](y.slice(0, c)).map((v, i) => [c + i, v])], T.d4);
  if (mundo.valor === "si" && desde < 120 && desde + n > 120) { g.strokeStyle = T.d1; g.lineWidth = 2; g.beginPath(); g.moveTo(X(119.5), 8); g.lineTo(X(119.5), Y(0)); g.stroke();
    const izquierda = X(119.5) > W / 2; g.fillStyle = T.tinta; g.textAlign = izquierda ? "right" : "left"; g.fillText("It opens across the street", X(119.5) + (izquierda ? -7 : 7), 19); }
});
L.vista.append(leyenda([["tinta", "Sales (dotted, the ones it does not know)"], [4, "Prediction"]]));
const error = (m, c) => { const p = METODOS[m](y.slice(0, c)); return p.reduce((s, v, i) => s + Math.abs(v - y[c + i]), 0) / H; };
function ver() {
  alfa.nodo.hidden = cual.valor !== "suave"; const c = corte.valor, m = cual.valor, real = y.slice(c, c + H).reduce((a, b) => a + b) / H;
  const cortes = Array.from({ length: Math.floor((DIAS - H - 56) / 7) + 1 }, (_, i) => 56 + 7 * i), suma = q => cortes.reduce((s, k) => s + error(q, k), 0), rel = suma(m) / suma("semana");
  const roto = mundo.valor === "si" && c <= 120 && c + H > 120, reciente = mundo.valor === "si" && c > 120 && c < 145;
  L.leer(`Here it is wrong by ${pct(error(m, c) / real)} on average. ${m === "semana" ? "It is the minimum rival: any other method has to beat it." : `Over ${cortes.length} different dates, its error is ${num(rel)} times that of repeating last week${rel < .985 ? ": it beats it." : rel > 1.015 ? ": pierde." : ": empatan."}`}${roto ? " The change falls inside what has to be predicted: nobody could see it coming." : reciente ? " The change is recent. Compare which one learns it first." : ""}`);
  V.pintar();
}
const con = (t, c) => el("div", { className: "control ancho-total" }, t, c.nodo);
L.controles.append(con("Method", cual), corte.nodo, alfa.nodo, con("What happens on day 120", mundo), fila(boton("Another bakery", () => { semilla++; crear(); ver(); }, true)));
crear(); ver();
