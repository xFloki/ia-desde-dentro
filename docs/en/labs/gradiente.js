// Descenso de gradiente en una curva con dos valles.
import { lamina, rango, boton, fila, lienzo, motor, disco, num } from "./base.js";
const f = x => .06 * x ** 4 - .55 * x ** 2 + .35 * x + 1.9, df = x => .24 * x ** 3 - 1.1 * x + .35;
const [X0, X1, Y1] = [-3.6, 3.6, 4.6], FONDO = -2.292, OTRO = 1.955;
const L = lamina("gradiente", "¿Llega la bola al valle más hondo?");
let camino = [3.2], v = 0;
const V = lienzo(L.vista, { proporcion: .52, etiqueta: "Curva de pérdida con dos valles y el recorrido de la bola" }, (g, W, H, T) => {
  const px = x => (x - X0) / (X1 - X0) * W, py = y => H - 46 - y / Y1 * (H - 60);
  g.lineWidth = 3; g.strokeStyle = T.tinta; g.beginPath();
  for (let i = 0; i <= 200; i++) { const x = X0 + (X1 - X0) * i / 200; g.lineTo(px(x), py(f(x))); } g.stroke();
  g.font = "600 15px Gabarito, sans-serif"; g.fillStyle = T.suave; g.textAlign = "center";
  g.fillText("valle hondo", px(FONDO), py(f(FONDO)) + 24); g.fillText("valle corto", px(OTRO), py(f(OTRO)) + 24);
  g.lineWidth = 2; g.strokeStyle = T.d4; g.beginPath(); camino.forEach(x => g.lineTo(px(x), py(f(x)))); g.stroke();
  camino.forEach(x => disco(g, px(x), py(f(x)), 4, T.d4));
  const x = camino.at(-1); g.lineWidth = 2.5; disco(g, px(x), py(f(x)), 11, T.marcador, T.tinta);
});
const tasa = rango("Tasa de aprendizaje", { min: .01, max: 1.2, paso: .01, valor: .08, formato: x => num(x) });
const inercia = rango("Inercia", { min: 0, max: .95, paso: .05, valor: 0, formato: x => num(x), ayuda: "Parte de la velocidad que conserva de un paso al siguiente." });
const salida = rango("Punto de salida", { min: -3.4, max: 3.4, paso: .1, valor: 3.2, formato: x => num(x, 1) }, reiniciar);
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
  L.leer(!pasos && !fuera ? `La bola está a una altura de ${num(f(x))}. En cada paso mira la pendiente bajo sus pies, ${num(df(x))}, y se mueve en sentido contrario.`
    : fuera ? `Se ha salido de la curva en ${pasos + 1} pasos. Con una tasa de ${num(tasa.valor)} cada salto la deja más arriba que antes.`
    : llegado ? (x < 0 ? `Ha llegado al valle hondo en ${pasos} pasos. Altura ${num(f(x))}.` : `Se ha parado en el valle corto tras ${pasos} pasos, a una altura de ${num(f(x))}. Ahí la pendiente es casi cero, y para ella ese es el fondo.`)
    : `Paso ${pasos}: altura ${num(f(x))} y pendiente ${num(df(x))}.`);
  V.pintar();
}
const seguir = () => { if (fuera) { camino = [salida.valor]; v = 0; } };
const bajar = boton("Bajar", seguir, true);
L.controles.append(tasa.nodo, inercia.nodo, salida.nodo, fila(bajar, boton("Un paso", () => { M.parar(); seguir(); dar(); }), boton("Volver a empezar", reiniciar)));
M = motor(bajar, ["Bajar", "Parar"], dar, 90);
pintar();
