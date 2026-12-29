// ¿Cuántas conversaciones largas caben en una GPU? La caché de claves y valores, con y sin compartir cabezas.
import { lamina, rango, segmentos, lienzo, el, num, miles, leyenda } from "./base.js";
const L = lamina("memoria-kv", "How many conversations fit in the GPU?");
// Configuraciones publicadas de dos modelos abiertos (Llama 3, 2024): capas, cabezas de consulta, cabezas de clave y valor, tamaño de cabeza, parámetros.
const MODELOS = { "8b": [32, 32, 8, 128, 8e9], "70b": [80, 64, 8, 128, 70e9] }, GPU = 80;
const gb = (capas, kv, dim, tokens, bytes) => 2 * capas * kv * dim * tokens * bytes / 1e9; // como memoria_kv() en modernas.py
const modelo = segmentos("Model", [["8b", "8 billion parameters"], ["70b", "70.000 millones"]], "8b", () => pintar());
const forma = segmentos("Keys and values", [["mha", "One per head"], ["gqa", "Grouped"], ["mqa", "One for all"]], "gqa", () => pintar());
const bytes = segmentos("Numbers of", [["2", "16 bits"], ["1", "8 bits"]], "2", () => pintar());
const largo = rango("Length of each conversation", { min: 3, max: 5.1, paso: .05, valor: 4.3, formato: x => miles(+(10 ** x).toPrecision(2)) + " tokens" }, () => pintar());
L.controles.append(el("div", { className: "ancho-total" }, modelo.nodo), el("div", { className: "control" }, "Keys and values", forma.nodo), el("div", { className: "control" }, "Numbers of", bytes.nodo), largo.nodo);
let cuenta = { pesos: 0, una: 0, caben: 0 };
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .55 : .26, etiqueta: "An 80 GB GPU filled with the model's weights and the memory of each conversation" }, (g, W, H, T) => {
  const x = v => v / GPU * (W - 4) + 2, alto = H - 34; g.fillStyle = T.panel2; g.fillRect(2, 6, W - 4, alto); g.strokeStyle = T.fuerte; g.lineWidth = 2; g.strokeRect(2, 6, W - 4, alto);
  const p = Math.min(cuenta.pesos, GPU); g.fillStyle = T.tinta; g.fillRect(2, 6, x(p) - 2, alto);
  const n = Math.min(cuenta.caben, 400); for (let i = 0; i < n; i++) { const a = x(p + i * cuenta.una), b = x(p + (i + 1) * cuenta.una); g.fillStyle = T.marcador; g.fillRect(a, 6, Math.max(1, b - a - (b - a > 4 ? 2 : 0)), alto); }
  g.font = "600 14px Gabarito, sans-serif"; g.fillStyle = T.suave; g.textAlign = "left"; g.fillText("0 GB", 2, H - 8); g.textAlign = "right"; g.fillText("80 GB", W - 2, H - 8);
});
L.vista.append(leyenda([["tinta", "The model's weights"], ["marcador", "One conversation each"]]));
function pintar() {
  const [capas, cabezas, agrupadas, dim, n] = MODELOS[modelo.valor], kv = { mha: cabezas, gqa: agrupadas, mqa: 1 }[forma.valor], b = +bytes.valor, t = +(10 ** largo.valor).toPrecision(2);
  cuenta = { pesos: n * b / 1e9, una: gb(capas, kv, dim, t, b) }; cuenta.caben = Math.max(0, Math.floor((GPU - cuenta.pesos) / cuenta.una)); V.pintar();
  const una = `Each conversation of ${miles(t)} tokens needs ${num(cuenta.una, cuenta.una < 10 ? 2 : 1)} GB`;
  if (cuenta.pesos > GPU) return L.leer(`Not even the weights fit: they take up ${num(cuenta.pesos, 0)} GB. You need several GPUs, or numbers with fewer bits.`);
  L.leer(`${una}: ${kv === 1 ? "a single key and value pair per layer and token" : `${kv} key and value pairs per layer and token`}. After the ${num(cuenta.pesos, 0)} GB of weights ${cuenta.caben === 0 ? "none fit" : cuenta.caben === 1 ? "only one fits" : `${miles(cuenta.caben)} fit at once`}.${forma.valor !== "mha" ? ` With one per head it would be ${miles(Math.max(0, Math.floor((GPU - cuenta.pesos) / gb(capas, cabezas, dim, t, b))))}.` : ""}`);
}
pintar();
