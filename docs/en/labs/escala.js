// Un presupuesto de GPU, días y tamaño: ¿qué modelo te sale, cuánto cuesta y qué habrías hecho mejor?
import { lamina, segmentos, rango, boton, fila, lienzo, el, num, miles, leyenda, disco, quieto } from "./base.js";
// Pérdida = E + A / N^a + B / D^b. Constantes del reajuste de Chinchilla de Besiroglu y otros (2024).
const E = 1.8172, A = 482.01, B = 2085.43, a = .3478, b = .3658, OPS = 4e14, EUROS = 2.5, WATIOS = 1000, WEB = 15e12, LO = 8, HI = 12, META = 2;
const perdida = (n, C) => E + A / 10 ** (n * a) + B / (10 ** (C - n) / 6) ** b, mejor = C => { let m = LO; for (let n = LO; n <= HI; n += .01) if (perdida(n, C) < perdida(m, C)) m = n; return m; };
const dos = x => x < 9.95 ? num(x, 1).replace(",0", "") : miles(+x.toPrecision(2)), cant = x => x >= 9.95e11 && x < 1.05e12 ? "one trillion" : x >= 1e12 ? `${dos(x / 1e12)} ${x < 1.05e12 ? "trillion" : "billones"}` : x >= 1e9 ? `${dos(x / 1e9 * 1000)} billion` : `${dos(x / 1e6)} million`, dinero = x => x >= 1e6 ? `€${dos(x / 1e6)} ${x < 1.05e6 ? "million" : "million"}` : `${miles(+x.toPrecision(2))} €`;
const L = lamina("escala", "Train a large model on your budget");
let reto = false, record = Infinity;
const barato = (() => { let C = 19; while (perdida(mejor(C), C) > META) C += .005; return 10 ** C / OPS / 3600 * EUROS; })();
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? .8 : .48, etiqueta: "Loss as a function of model size, with the compute you have bought" }, (g, W, H, T) => {
  const C = computo(), Y0 = 1.85, Y1 = 2.8, px = n => 46 + (n - LO) / (HI - LO) * (W - 62), py = y => 18 + (1 - (Math.min(y, Y1) - Y0) / (Y1 - Y0)) * (H - 70), curva = (c, color, ancho) => { g.strokeStyle = color; g.lineWidth = ancho; g.beginPath(); for (let n = LO; n <= HI; n += .02) { const y = perdida(n, c); y <= Y1 ? g.lineTo(px(n), py(y)) : g.moveTo(px(n), py(Y1)); } g.stroke(); };
  g.font = "600 14px Gabarito, sans-serif"; g.fillStyle = T.suave; g.strokeStyle = T.linea; g.lineWidth = 1; g.textAlign = "right"; for (const y of [2, 2.2, 2.4, 2.6, 2.8]) { g.beginPath(); g.moveTo(46, py(y)); g.lineTo(W - 16, py(y)); g.stroke(); g.fillText(num(y, 1), 38, py(y) + 5); }
  g.textAlign = "center"; for (const [n, t] of [[8, "100"], [9, "1.000"], [10, "10.000"], [11, "100.000"]]) g.fillText(t, px(n), H - 28); g.fillText("Millions of parameters", W / 2, H - 6);
  if (reto) { g.strokeStyle = T.d3; g.lineWidth = 2.5; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(46, py(META)); g.lineTo(W - 16, py(META)); g.stroke(); g.setLineDash([]); }
  curva(C, T.tinta, 3); const m = mejor(C), n = tam.valor; disco(g, px(m), py(perdida(m, C)), 7, T.fondo, T.tinta); g.lineWidth = 2.5; disco(g, px(n), py(perdida(n, C)), 11, T.marcador, T.tinta);
});
const datos = el("dl", { className: "cuentas-escala" }); L.vista.append(leyenda([["marcador", "Your model. The empty circle is the best size for that compute"]]));
const gpus = rango("GPU", { min: 2, max: 5, paso: .05, valor: 2, formato: x => miles(+(10 ** x).toPrecision(2)) }, () => pintar()), dias = rango("Days", { min: 1, max: 120, valor: 10 }, () => pintar());
const tam = rango("Size of the model", { min: LO, max: HI, paso: .02, valor: 11.3, formato: x => cant(10 ** x), ayuda: "More parameters hold more things, but with the same compute they read less text." }, () => pintar());
const cual = segmentos("What you want to do", [["libre", "Try things out"], ["reto", "Challenge: good and cheap"]], "libre", v => { reto = v === "reto"; record = Infinity; pintar(); });
const sube = boton("Move to the best size", () => { const meta = mejor(computo()), ini = tam.valor, t0 = performance.now(); if (quieto()) { tam.valor = meta; return pintar(); } const tic = t => { const q = Math.min(1, (t - t0) / 600), s = q * q * (3 - 2 * q); tam.valor = ini + (meta - ini) * s; pintar(); if (q < 1) requestAnimationFrame(tic); }; requestAnimationFrame(tic); });
const probar = boton("Train this one", () => { const c = coste(), y = perdida(tam.valor, computo()); if (y > META) return L.leer(`It ends at ${num(y, 3)} and you needed ${num(META)}. You have spent ${dinero(c)} for nothing.`); const mejora = c < record; record = Math.min(record, c); const x = c / barato; L.leer(`You did it! It cost ${dinero(c)}${mejora ? "" : `, and your record is ${dinero(record)}`}. ${x < 1.05 ? "It cannot be done more cheaply: you have found the exact split." : `It can be done about ${x < 10 ? num(x, 1) : miles(+x.toPrecision(2))} times more cheaply. ${y < META - .03 ? "You have quality to spare: lower the days or the GPUs. " : ""}Try another size too: the best one is at the bottom of the curve.`}`); }, true);
L.controles.append(el("div", { className: "ancho-total" }, cual.nodo), gpus.nodo, dias.nodo, tam.nodo, fila(probar, sube), el("div", { className: "ancho-total" }, datos));
const horas = () => +(10 ** gpus.valor).toPrecision(2) * dias.valor * 24, computo = () => Math.log10(horas() * 3600 * OPS), coste = () => horas() * EUROS;
function pintar() {
  const C = computo(), n = tam.valor, D = 10 ** (C - n) / 6, m = mejor(C), y = perdida(n, C), z = perdida(m, C), veces = D / 10 ** n;
  probar.hidden = !reto; sube.hidden = reto;
  datos.replaceChildren(...[["Reads", `${cant(D)} tokens`], ["Per parameter", `${veces < 10 ? num(veces, 1) : miles(veces)} tokens`], ["Costs", dinero(coste())], ["Uses", `${dos(horas() * WATIOS / 1e6)} MWh`]].map(([k, v]) => el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v })))); V.pintar();
  if (reto) return L.leer(`Bring the loss down to ${num(META)}, the dashed line, spending as little as possible. You are now at ${num(y, 3)} for ${dinero(coste())}.`);
  L.leer((y - z < .004 ? `A good split: loss ${num(y, 3)}, and with this compute you cannot go below ${num(z, 3)}.` : n > m ? `Too big for the little it reads. For the same money, one with ${cant(10 ** m)} would bring the loss down from ${num(y, 3)} to ${num(z, 3)}.` : `Too small: it has read a lot and has no more room. For the same money, one with ${cant(10 ** m)} would bring the loss down from ${num(y, 3)} to ${num(z, 3)}. In exchange, this one will be cheaper to use.`)
    + (D > WEB ? ` Careful: FineWeb, one of the largest open collections of English text, has about 15 trillion tokens. Here it would have to be repeated ${dos(D / WEB)} times.` : ""));
}
pintar();
