// Un péndulo que imagina antes de moverse, con más o menos conocimiento del mundo.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, motor, el, num, plural, disco, leyenda } from "./base.js";
import { mover, aprendido, planear, premio } from "../js/modelo-mundo.js";
const L = lamina("pendulo", "Imagine before you move");
const MODELOS = { uno: aprendido(0), tres: aprendido(1), ocho: aprendido(2), leyes: mover }; let R, s, plan, vistos, pasos, a, buenos, cola;
const V = lienzo(L.vista, { proporcion: .72, maximo: 560, etiqueta: "Pendulum with the futures it imagines" }, (g, W, H, T) => {
  const cx = W / 2, cy = H / 2, l = H * .38, P = e => [cx + e[1] * l, cy - e[0] * l];
  g.strokeStyle = T.linea; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, l, 0, 7); g.stroke(); g.setLineDash([4, 6]); g.strokeStyle = T.fuerte; g.beginPath(); g.moveTo(cx, cy - l - 16); g.lineTo(cx, cy - l + 16); g.stroke(); g.setLineDash([]);
  const camino = (c, r0, color, ancho, op) => { g.globalAlpha = op; g.strokeStyle = color; g.lineWidth = ancho; g.lineJoin = "round"; g.beginPath(); c.forEach((e, t) => { const k = l * (r0 - .5 * t / c.length); g.lineTo(cx + e[1] * k, cy - e[0] * k); }); g.stroke(); g.globalAlpha = 1; };
  if (vistos) { vistos.slice(8, 40).forEach(v => camino(v.camino, 1, T.suave, 1.5, .35)); camino(vistos[0].camino, 1, T.d4, 4, 1); }
  cola.forEach((e, i) => disco(g, ...P(e), 3, T.d1)); const [x, y] = P(s);
  g.strokeStyle = T.tinta; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); disco(g, cx, cy, 7, T.tinta); disco(g, x, y, 14, T.d1);
  g.fillStyle = T.suave; g.font = "500 15px Gabarito, sans-serif"; g.fillText("Goal", cx + 10, cy - l - 8);
  g.fillStyle = T.linea; g.fillRect(cx - 60, H - 14, 120, 6); g.fillStyle = T.d3; g.fillRect(a < 0 ? cx + a * 30 : cx, H - 14, Math.abs(a) * 30, 6);
});
L.vista.append(leyenda([[1, "Where it is"], [4, "The best plan it imagines"], [3, "Push from the motor"]]));
const sabe = segmentos("What it knows about the world", [["uno", "From 1 game"], ["tres", "From 3 games"], ["ocho", "From 8 games"], ["leyes", "The exact physics"]], "ocho", () => empezar());
const lejos = rango("How many steps it imagines", { min: 3, max: 40, valor: 20, formato: v => plural(v, "paso", "pasos") }, () => empezar());
const cada = rango("It thinks again every", { min: 1, max: 20, valor: 1, formato: v => plural(v, "paso", "pasos") }, () => empezar());
function empezar() { R = azar(4); s = [Math.cos(3), Math.sin(3), 0]; plan = null; vistos = null; pasos = 0; a = 0; buenos = 0; cola = []; L.leer("It is hanging down. The motor cannot lift it in one go: it will have to rock. Press \"Start it up\"."); V.pintar(); }
function paso() {
  const n = Math.min(cada.valor, lejos.valor), t = pasos % n; if (!t) ({ plan, vistos } = planear(MODELOS[sabe.valor], s, R, lejos.valor, plan)); a = plan[t]; s = mover(s, a); pasos++; cola.push(s); if (cola.length > 25) cola.shift(); buenos = premio(s, a) > .9 ? buenos + 1 : 0;
  const g = Math.round(Math.acos(Math.max(-1, Math.min(1, s[0]))) * 180 / Math.PI);
  if (!(pasos % 5) || buenos === 40) L.leer(buenos >= 40 ? `It has lifted it and is keeping it up. It took ${num((pasos - buenos) / 20, 1)} seconds.` : pasos > 200 ? `It has been ${num(pasos / 20, 1)} seconds and it is ${g}° from the goal. ${lejos.valor < 15 ? "With so little foresight it does not understand that it has to move away to gain momentum." : n > 5 ? "It keeps following old plans even though they no longer fit what has happened." : "What it believes about the world does not match what happens."}` : `Second ${num(pasos / 20, 1)}. It is ${g}° from the goal and has imagined ${plural(180 * Math.ceil(pasos / n), "future", "futures")}.`);
  V.pintar(); return pasos < 400 && buenos < 40;
}
const b = boton("Start it up", () => { if (pasos >= 400 || buenos >= 40) empezar(); }, true); const M = motor(b, ["Start it up", "Stop"], paso, 45);
L.controles.append(el("div", { className: "control ancho-total" }, "What it knows about the world", sabe.nodo), lejos.nodo, cada.nodo, fila(b, boton("One step", () => { M.parar(); if (pasos < 400) paso(); }), boton("Back to the bottom", () => { M.parar(); empezar(); })));
empezar();
