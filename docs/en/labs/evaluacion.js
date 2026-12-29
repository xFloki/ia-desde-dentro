// ¿Mejora o suerte? Dos sistemas simulados cuya calidad real sí conocemos.
import { lamina, rango, segmentos, boton, fila, lienzo, azar, num, pct, el } from "./base.js";
const L = lamina("evaluacion", "Is it better, or did it get lucky?");
const VECES = 600; let difs = [], semilla = 1, uno = 0;
const n = rango("Questions in the exam", { min: 20, max: 1000, paso: 20, valor: 100 }, () => pintar());
const a = rango("True quality of A", { min: .5, max: .95, paso: .01, valor: .76, formato: x => pct(x) }, () => pintar());
const b = rango("True quality of B", { min: .5, max: .95, paso: .01, valor: .8, formato: x => pct(x) }, () => pintar());
const modo = segmentos("Questions", [["mismas", "The same for both"], ["distintas", "Different for each one"]], "mismas", () => pintar());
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
const V = lienzo(L.vista, { proporcion: .42, etiqueta: "Histogram of B's advantage in 600 exams" }, (g, W, H, T) => {
  const R = Math.max(.12, ...difs.map(Math.abs)) * 1.08, base = H - 34, paso = Math.max(1 / n.valor, 2 * R / 60), bins = new Map();
  difs.forEach(d => { const k = Math.round(d / paso); bins.set(k, (bins.get(k) ?? 0) + 1); });
  const m = Math.max(...bins.values()), X = d => W / 2 + d / R * W / 2, w = Math.max(2, paso / (2 * R) * W - 1.5);
  bins.forEach((c, k) => { g.fillStyle = k > 0 ? T.d5 : k < 0 ? T.d4 : T.fuerte; const h = c / m * (base - 26); g.fillRect(X(k * paso) - w / 2, base - h, w, h); });
  g.strokeStyle = T.tinta; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, base); g.lineTo(W, base); g.moveTo(W / 2, 8); g.lineTo(W / 2, base); g.stroke();
  g.font = "600 15px Gabarito, sans-serif"; g.fillStyle = T.tinta; g.textAlign = "left"; g.fillText("A wins", 4, base + 22); g.textAlign = "right"; g.fillText("B wins", W - 4, base + 22); g.textAlign = "center"; g.fillText("empate", W / 2, base + 22);
  const x = X(uno); g.fillStyle = T.marcador; g.strokeStyle = T.tinta; g.lineWidth = 2; g.beginPath(); g.moveTo(x, base); g.lineTo(x - 9, base - 17); g.lineTo(x + 9, base - 17); g.closePath(); g.fill(); g.stroke();
});
function pintar() {
  const r = azar(7); difs = Array.from({ length: VECES }, () => examen(r)); uno = examen(azar(semilla * 7919));
  const gana = difs.filter(d => d > 0).length / VECES, o = [...difs].sort((x, y) => x - y), real = b.valor - a.valor;
  L.leer(`Your exam (the yellow mark) says that B scores ${num(Math.abs(uno) * 100, 1)} points ${uno < 0 ? "less" : "more"}. ${Math.abs(real) < .005 ? "The truth is that they are equally good." : `The truth is ${num(Math.abs(real) * 100, 0)} points ${real < 0 ? "less" : "more"}.`} If you repeated the exam, the result would almost always go from ${num(o[Math.floor(VECES * .025)] * 100, 1).replace("-", "−")} to ${num(o[Math.floor(VECES * .975)] * 100, 1).replace("-", "−")}, and B would win ${Math.round(gana * 100)} times out of 100.`);
  V.pintar();
}
L.controles.append(n.nodo, a.nodo, b.nodo, el("div", { className: "control" }, "Questions", modo.nodo), fila(boton("Run another exam", () => { semilla++; pintar(); }, true)));
pintar();
