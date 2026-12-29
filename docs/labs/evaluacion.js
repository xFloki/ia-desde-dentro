// ¿Mejora o suerte? Dos sistemas simulados cuya calidad real sí conocemos.
import { lamina, rango, segmentos, boton, fila, lienzo, azar, num, pct, el } from "./base.js";
const L = lamina("evaluacion", "¿Es mejor o ha tenido suerte?");
const VECES = 600; let difs = [], semilla = 1, uno = 0;
const n = rango("Preguntas del examen", { min: 20, max: 1000, paso: 20, valor: 100 }, () => pintar());
const a = rango("Calidad real de A", { min: .5, max: .95, paso: .01, valor: .76, formato: x => pct(x) }, () => pintar());
const b = rango("Calidad real de B", { min: .5, max: .95, paso: .01, valor: .8, formato: x => pct(x) }, () => pintar());
const modo = segmentos("Preguntas", [["mismas", "Las mismas para los dos"], ["distintas", "Distintas para cada uno"]], "mismas", () => pintar());
// Con las mismas preguntas, los dos suelen acertar y fallar en las mismas: B solo cambia de resultado en algunas.
function examen(r) {
  const [p, q, N] = [a.valor, b.valor, n.valor]; let s = 0;
  for (let i = 0; i < N; i++) {
    const A = r() < p;
    if (modo.valor === "distintas") s += (r() < q) - A;
    else { const roto = .03, arregla = Math.min(1, (q - p * (1 - roto)) / (1 - p)), B = arregla >= 0 ? (A ? r() >= roto : r() < arregla) : A && r() < q / p; s += B - A; }
  }
  return s / N;
}
const V = lienzo(L.vista, { proporcion: .42, etiqueta: "Histograma de la ventaja de B en 600 exámenes" }, (g, W, H, T) => {
  const R = Math.max(.12, ...difs.map(Math.abs)) * 1.08, base = H - 34, paso = Math.max(1 / n.valor, 2 * R / 60), bins = new Map();
  difs.forEach(d => { const k = Math.round(d / paso); bins.set(k, (bins.get(k) ?? 0) + 1); });
  const m = Math.max(...bins.values()), X = d => W / 2 + d / R * W / 2, w = Math.max(2, paso / (2 * R) * W - 1.5);
  bins.forEach((c, k) => { g.fillStyle = k > 0 ? T.d5 : k < 0 ? T.d4 : T.fuerte; const h = c / m * (base - 26); g.fillRect(X(k * paso) - w / 2, base - h, w, h); });
  g.strokeStyle = T.tinta; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, base); g.lineTo(W, base); g.moveTo(W / 2, 8); g.lineTo(W / 2, base); g.stroke();
  g.font = "600 15px Gabarito, sans-serif"; g.fillStyle = T.tinta; g.textAlign = "left"; g.fillText("Gana A", 4, base + 22); g.textAlign = "right"; g.fillText("Gana B", W - 4, base + 22); g.textAlign = "center"; g.fillText("empate", W / 2, base + 22);
  const x = X(uno); g.fillStyle = T.marcador; g.strokeStyle = T.tinta; g.lineWidth = 2; g.beginPath(); g.moveTo(x, base); g.lineTo(x - 9, base - 17); g.lineTo(x + 9, base - 17); g.closePath(); g.fill(); g.stroke();
});
function pintar() {
  const r = azar(7); difs = Array.from({ length: VECES }, () => examen(r)); uno = examen(azar(semilla * 7919));
  const gana = difs.filter(d => d > 0).length / VECES, o = [...difs].sort((x, y) => x - y), real = b.valor - a.valor;
  L.leer(`Tu examen (la marca amarilla) dice que B saca ${num(Math.abs(uno) * 100, 1)} puntos ${uno < 0 ? "menos" : "más"}. ${Math.abs(real) < .005 ? "La verdad es que son igual de buenos." : `La verdad son ${num(Math.abs(real) * 100, 0)} puntos ${real < 0 ? "menos" : "más"}.`} Si repitieras el examen, el resultado iría casi siempre de ${num(o[Math.floor(VECES * .025)] * 100, 1).replace("-", "−")} a ${num(o[Math.floor(VECES * .975)] * 100, 1).replace("-", "−")}, y B ganaría ${Math.round(gana * 100)} de cada 100 veces.`);
  V.pintar();
}
L.controles.append(n.nodo, a.nodo, b.nodo, el("div", { className: "control" }, "Preguntas", modo.nodo), fila(boton("Hacer otro examen", () => { semilla++; pintar(); }, true)));
pintar();
