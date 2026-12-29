// Descenso de gradiente en una curva con dos valles.
import { lamina, rango, boton, fila, lienzo, motor, disco, num } from "./base.js";
const f = x => .06 * x ** 4 - .55 * x ** 2 + .35 * x + 1.9, df = x => .24 * x ** 3 - 1.1 * x + .35;
const [X0, X1, Y1] = [-3.6, 3.6, 4.6], FONDO = -2.292, OTRO = 1.955;
const L = lamina("gradiente", "Does the ball reach the deepest valley?");
let camino = [3.2], v = 0;
const V = lienzo(L.vista, { proporcion: .52, etiqueta: "Loss curve with two valleys and the path of the ball" }, (g, W, H, T) => {
  const px = x => (x - X0) / (X1 - X0) * W, py = y => H - 46 - y / Y1 * (H - 60);
  g.lineWidth = 3; g.strokeStyle = T.tinta; g.beginPath();
  for (let i = 0; i <= 200; i++) { const x = X0 + (X1 - X0) * i / 200; g.lineTo(px(x), py(f(x))); } g.stroke();
  g.font = "600 15px Gabarito, sans-serif"; g.fillStyle = T.suave; g.textAlign = "center";
  g.fillText("deep valley", px(FONDO), py(f(FONDO)) + 24); g.fillText("shallow valley", px(OTRO), py(f(OTRO)) + 24);
  g.lineWidth = 2; g.strokeStyle = T.d4; g.beginPath(); camino.forEach(x => g.lineTo(px(x), py(f(x)))); g.stroke();
  camino.forEach(x => disco(g, px(x), py(f(x)), 4, T.d4));
  const x = camino.at(-1); g.lineWidth = 2.5; disco(g, px(x), py(f(x)), 11, T.marcador, T.tinta);
});
const tasa = rango("Learning rate", { min: .01, max: 1.2, paso: .01, valor: .08, formato: x => num(x) });
const inercia = rango("Momentum", { min: 0, max: .95, paso: .05, valor: 0, formato: x => num(x), ayuda: "Share of the speed it keeps from one step to the next." });
const salida = rango("Starting point", { min: -3.4, max: 3.4, paso: .1, valor: 3.2, formato: x => num(x, 1) }, reiniciar);
function reiniciar() { M?.parar(); camino = [salida.valor]; v = 0; pintar(); }
function dar() {
  const x = camino.at(-1); v = inercia.valor * v - tasa.valor * df(x);
  const y = x + v; if (Math.abs(y) > 3.6) { camino.push(Math.sign(y) * 3.55); fuera = true; pintar(); return false; }
  camino.push(y); if (camino.length > 400) camino.shift();
  pasos++; pintar(); return Math.abs(v) > 5e-4 || Math.abs(df(y)) > 5e-4;
}
let fuera = false, pasos = 0, M;
function pintar() {
  if (camino.length === 1) { fuera = false; pasos = 0; }
  const x = camino.at(-1), llegado = Math.abs(df(x)) < .02 && Math.abs(v) < .01;
  L.leer(!pasos && !fuera ? `The ball is at a height of ${num(f(x))}. At each step it looks at the slope beneath its feet, ${num(df(x))}, and moves in the opposite direction.`
    : fuera ? `It has left the curve in ${pasos + 1} steps. With a rate of ${num(tasa.valor)} each jump leaves it higher than before.`
    : llegado ? (x < 0 ? `It has reached the deep valley in ${pasos} steps. Height ${num(f(x))}.` : `It has stopped in the shallow valley after ${pasos} steps, at a height of ${num(f(x))}. The slope there is almost zero, and as far as it knows that is the bottom.`)
    : `Step ${pasos}: height ${num(f(x))} and slope ${num(df(x))}.`);
  V.pintar();
}
const seguir = () => { if (fuera) { camino = [salida.valor]; v = 0; } };
const bajar = boton("Go down", seguir, true);
L.controles.append(tasa.nodo, inercia.nodo, salida.nodo, fila(bajar, boton("One step", () => { M.parar(); seguir(); dar(); }), boton("Start again", reiniciar)));
M = motor(bajar, ["Go down", "Stop"], dar, 90);
pintar();
