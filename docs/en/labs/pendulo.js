// Un péndulo que imagina antes de moverse, con más o menos conocimiento del mundo.
import { lamina, segmentos, rango, boton, fila, lienzo, azar, motor, el, num, plural, disco, leyenda } from "./base.js";
import { mover, aprendido, planear, premio } from "../js/modelo-mundo.js";
const L = lamina("pendulo", "Imagina antes de moverse");
const MODELOS = { uno: aprendido(0), tres: aprendido(1), ocho: aprendido(2), leyes: mover }; let R, s, plan, vistos, pasos, a, buenos, cola;
const V = lienzo(L.vista, { proporcion: .72, maximo: 560, etiqueta: "Péndulo con los futuros que imagina" }, (g, W, H, T) => {
  const cx = W / 2, cy = H / 2, l = H * .38, P = e => [cx + e[1] * l, cy - e[0] * l];
  g.strokeStyle = T.linea; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, l, 0, 7); g.stroke(); g.setLineDash([4, 6]); g.strokeStyle = T.fuerte; g.beginPath(); g.moveTo(cx, cy - l - 16); g.lineTo(cx, cy - l + 16); g.stroke(); g.setLineDash([]);
  const camino = (c, r0, color, ancho, op) => { g.globalAlpha = op; g.strokeStyle = color; g.lineWidth = ancho; g.lineJoin = "round"; g.beginPath(); c.forEach((e, t) => { const k = l * (r0 - .5 * t / c.length); g.lineTo(cx + e[1] * k, cy - e[0] * k); }); g.stroke(); g.globalAlpha = 1; };
  if (vistos) { vistos.slice(8, 40).forEach(v => camino(v.camino, 1, T.suave, 1.5, .35)); camino(vistos[0].camino, 1, T.d4, 4, 1); }
  cola.forEach((e, i) => disco(g, ...P(e), 3, T.d1)); const [x, y] = P(s);
  g.strokeStyle = T.tinta; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke(); disco(g, cx, cy, 7, T.tinta); disco(g, x, y, 14, T.d1);
  g.fillStyle = T.suave; g.font = "500 15px Gabarito, sans-serif"; g.fillText("Meta", cx + 10, cy - l - 8);
  g.fillStyle = T.linea; g.fillRect(cx - 60, H - 14, 120, 6); g.fillStyle = T.d3; g.fillRect(a < 0 ? cx + a * 30 : cx, H - 14, Math.abs(a) * 30, 6);
});
L.vista.append(leyenda([[1, "Dónde está"], [4, "El mejor plan que imagina"], [3, "Empujón del motor"]]));
const sabe = segmentos("Qué sabe del mundo", [["uno", "Lo de 1 partida"], ["tres", "Lo de 3 partidas"], ["ocho", "Lo de 8 partidas"], ["leyes", "La física exacta"]], "ocho", () => empezar());
const lejos = rango("Cuántos pasos imagina", { min: 3, max: 40, valor: 20, formato: v => plural(v, "paso", "pasos") }, () => empezar());
const cada = rango("Vuelve a pensar cada", { min: 1, max: 20, valor: 1, formato: v => plural(v, "paso", "pasos") }, () => empezar());
function empezar() { R = azar(4); s = [Math.cos(3), Math.sin(3), 0]; plan = null; vistos = null; pasos = 0; a = 0; buenos = 0; cola = []; L.leer("Cuelga hacia abajo. El motor no puede subirlo de un tirón: tendrá que balancearse. Pulsa «Poner en marcha»."); V.pintar(); }
function paso() {
  const n = Math.min(cada.valor, lejos.valor), t = pasos % n; if (!t) ({ plan, vistos } = planear(MODELOS[sabe.valor], s, R, lejos.valor, plan)); a = plan[t]; s = mover(s, a); pasos++; cola.push(s); if (cola.length > 25) cola.shift(); buenos = premio(s, a) > .9 ? buenos + 1 : 0;
  const g = Math.round(Math.acos(Math.max(-1, Math.min(1, s[0]))) * 180 / Math.PI);
  if (!(pasos % 5) || buenos === 40) L.leer(buenos >= 40 ? `Lo ha levantado y lo mantiene. Ha tardado ${num((pasos - buenos) / 20, 1)} segundos.` : pasos > 200 ? `Lleva ${num(pasos / 20, 1)} segundos y está a ${g}° de la meta. ${lejos.valor < 15 ? "Con tan poca vista no entiende que hay que alejarse para coger impulso." : n > 5 ? "Sigue planes viejos aunque ya no encajen con lo que ha pasado." : "Lo que cree del mundo no coincide con lo que pasa."}` : `Segundo ${num(pasos / 20, 1)}. Está a ${g}° de la meta y ha imaginado ${plural(180 * Math.ceil(pasos / n), "futuro", "futuros")}.`);
  V.pintar(); return pasos < 400 && buenos < 40;
}
const b = boton("Poner en marcha", () => { if (pasos >= 400 || buenos >= 40) empezar(); }, true); const M = motor(b, ["Poner en marcha", "Parar"], paso, 45);
L.controles.append(el("div", { className: "control ancho-total" }, "Qué sabe del mundo", sabe.nodo), lejos.nodo, cada.nodo, fila(b, boton("Un paso", () => { M.parar(); if (pasos < 400) paso(); }), boton("Volver abajo", () => { M.parar(); empezar(); })));
empezar();
