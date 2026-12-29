// Probar varias veces: votar o verificar.
import { lamina, rango, boton, fila, lienzo, leyenda, el, pct, azar, plural } from "./base.js";
const L = lamina("muestras", "¿Cuántos intentos hacen falta?");
const N = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64], VECES = 1500;
let voto = [], semilla = 1;
const p = rango("Acierta cada intento", { min: .05, max: .95, paso: .05, valor: .4, formato: x => pct(x) }, () => calcular());
const trampa = rango("Errores que caen en la misma trampa", { min: 0, max: 1, paso: .1, valor: .2, formato: x => pct(x), ayuda: "El resto de los errores se reparte entre otras nueve respuestas." }, () => calcular());
const n = rango("Intentos", { min: 0, max: N.length - 1, valor: 7, formato: x => String(N[x]) }, () => pintar());
const responder = r => r() < p.valor ? 0 : r() < trampa.valor ? 1 : 2 + Math.floor(r() * 9);
const ganador = (c, r) => { const m = Math.max(...c), e = c.map((v, i) => i).filter(i => c[i] === m); return e[Math.floor(r() * e.length)]; };
function calcular() {
  const r = azar(3), ok = N.map(() => 0);
  for (let v = 0; v < VECES; v++) { const c = Array(11).fill(0); let k = 0; N.forEach((m, i) => { while (k < m) { c[responder(r)]++; k++; } if (ganador(c, r) === 0) ok[i]++; }); }
  voto = ok.map(x => x / VECES); pintar();
}
const V = lienzo(L.vista, { proporcion: .5, etiqueta: "Curvas de acierto según el número de intentos" }, (g, W, H, T) => {
  const x0 = 48, X = i => x0 + i / (N.length - 1) * (W - x0 - 16), Y = v => 14 + (1 - v) * (H - 56);
  g.font = "500 14px 'Spline Sans Mono', monospace"; g.lineWidth = 1; g.strokeStyle = T.linea; g.fillStyle = T.suave; g.textAlign = "right";
  for (const v of [0, .5, 1]) { g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(W, Y(v)); g.stroke(); g.fillText(pct(v), x0 - 7, Y(v) + 5); }
  g.textAlign = "center"; N.forEach((m, i) => { if (W > 480 || i % 2) g.fillText(m, X(i), H - 20); });
  g.fillStyle = T.marcador; g.globalAlpha = .45; g.fillRect(X(n.valor) - 8, 8, 16, H - 44); g.globalAlpha = 1;
  const curva = (f, c, raya) => { g.strokeStyle = g.fillStyle = c; g.lineWidth = 3; g.setLineDash(raya); g.beginPath(); N.forEach((m, i) => g.lineTo(X(i), Y(f(m, i)))); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(X(n.valor), Y(f(N[n.valor], n.valor)), 6, 0, 7); g.fill(); };
  curva(m => 1 - (1 - p.valor) ** m, T.d5, []); curva((m, i) => voto[i], T.d2, [9, 5]);
});
L.vista.append(leyenda([[5, "Con un verificador perfecto (línea continua)"], [2, "Votando (línea a trazos)"]]));
const caja = el("ul", { className: "barras" }); L.vista.append(el("p", { className: "rotulo", textContent: "Una votación de ejemplo" }), caja);
function pintar() {
  const m = N[n.valor], r = azar(semilla * 31 + 5), c = Array(11).fill(0); for (let i = 0; i < m; i++) c[responder(r)]++;
  const nombres = ["correcta", "trampa", "otras"], v = [c[0], c[1], c.slice(2).reduce((a, b) => a + b, 0)];
  caja.replaceChildren(...v.map((x, i) => { const b = el("i"); b.style.width = x / m * 100 + "%"; b.style.background = `var(--dato-${[5, 4, 1][i]})`; return el("li", {}, el("span", { className: "letra", textContent: nombres[i] }), el("span", { className: "pista-barra" }, b), el("span", { className: "valor", textContent: x })); }));
  const ver = 1 - (1 - p.valor) ** m, vot = voto[n.valor];
  L.leer(`Con ${plural(m, "intento", "intentos")}, votar acierta el ${pct(vot)} y un verificador perfecto, el ${pct(ver)}. ${m === 1 ? "Con uno solo da igual cómo elijas." : vot < p.valor - .02 ? "Votar sale peor que preguntar una vez: alguna respuesta mala se repite más que la buena." : vot > ver - .03 ? "Aquí no hace falta verificador." : "La diferencia es lo que vale poder comprobar la respuesta."}`);
  V.pintar();
}
L.controles.append(p.nodo, trampa.nodo, n.nodo, fila(boton("Repetir la votación", () => { semilla++; pintar(); })));
calcular();
