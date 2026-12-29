// Cuatro en raya contra la red de proyectos/cuatro-en-raya.
import { lamina, segmentos, boton, fila, el, num, pct, leyenda, plural } from "./base.js";
import { buscar, opinar, legales, poner, lineaDe, caida } from "../js/modelo-raya.js";
const L = lamina("raya", "Play against a network that taught itself");
let t, turno, pasado, acabada, pensado, empieza = true; // t: visto por quien mueve. turno: true si te toca a ti.
const tablero = el("div", { className: "raya" }), columnas = Array.from({ length: 7 }, (_, c) => { const b = el("button", { type: "button" }); b.addEventListener("click", () => jugar(c)); b.append(...Array.from({ length: 6 }, () => el("i"))); tablero.append(b); return b; });
const piensa = el("div", { className: "raya-piensa" }), rotulo = el("p", { className: "rotulo" }); L.vista.append(tablero, el("div", { className: "detalle" }, rotulo, piensa, leyenda([[1, "Visits in the search"], [3, "The network's intuition"]])));
const nivel = segmentos("How much it thinks", [["0", "Nothing: intuition only"], ["60", "It looks at 60 positions"], ["600", "It looks at 600 positions"]], "60", () => { if (turno && !acabada) ver(); });
const mio = () => turno ? 1 : -1; // el signo de tus fichas en t
function pintar() {
  const gana = lineaDe(t, -1) ?? [];
  columnas.forEach((b, c) => {
    b.setAttribute("aria-disabled", acabada || !turno || !!t[35 + c]); // disabled soltaría el foco del teclado en cada jugada
    b.setAttribute("aria-label", `Column ${c + 1}: ${[0, 1, 2, 3, 4, 5].map(f => t[f * 7 + c]).filter(Boolean).map(v => v === mio() ? "tuya" : "suya").join(", ") || "empty"}`);
    [...b.children].forEach((n, k) => { const i = (5 - k) * 7 + c; n.className = !t[i] ? "" : t[i] === mio() ? "tu" : "ella"; n.classList.toggle("ultima", i === pasado); n.classList.toggle("linea", gana.includes(i)); });
  });
}
function mostrar(q, titulo) {
  pensado = q; rotulo.textContent = titulo; const total = q.visitas.reduce((a, b) => a + b, 0);
  piensa.replaceChildren(...q.visitas.map((n, c) => { const barra = (v, papel) => { const i = el("i"); i.style.height = Math.max(v * 100, 1) + "%"; i.style.background = `var(--dato-${papel})`; return i; }; const d = el("div", { title: `Column ${c + 1}: intuition ${pct(q.P[c])}${total ? `, ${plural(n, "visit", "visits")}` : ""}` }, barra(total ? n / total : 0, 1), barra(q.P[c], 3)); return d; }));
}
const pensar = s => s ? buscar(t, s) : { ...opinar(t), visitas: Array(7).fill(0) };
const mejor = q => { const v = q.visitas.some(Boolean) ? q.visitas : q.P; return v.indexOf(Math.max(...v)); };
const animo = v => v > .6 ? "thinks it is winning" : v > .2 ? "sees itself slightly ahead" : v > -.2 ? "sees it as even" : v > -.6 ? "sees itself slightly behind" : "thinks it is losing";
function ver() { mostrar(pensar(+nivel.valor), "What the network would do in your place"); }
function fin() {
  if (lineaDe(t, -1)) { acabada = true; pintar(); L.leer(turno ? `It has made four in a row. ${+nivel.valor ? "Lower its level, or next time p" : "Next time p"}ress "What would you do?" when in doubt.` : "You won! Raise its level."); return true; }
  if (!legales(t).length) { acabada = true; pintar(); L.leer("A draw: the board is full."); return true; }
}
function mover(c) { pasado = caida(t, c); t = poner(t, c); turno = !turno; }
function jugar(c) { if (acabada || !turno || t[35 + c]) return; mover(c); if (!fin()) { pintar(); L.leer("Thinking…"); setTimeout(responde, 60); } }
function responde() {
  if (acabada || turno) return;
  const s = +nivel.valor, q = pensar(s), c = mejor(q), duda = q.P.indexOf(Math.max(...q.P)); mostrar(q, "What it thought on its last move"); mover(c); if (fin()) return; pintar();
  const nota = s ? q.medias[c] : q.nota;
  L.leer(`It plays column ${c + 1} and ${animo(nota)} (${num(nota).replace("-", "−")}, from −1 to 1). ${s && duda !== c ? `Its intuition was ${duda + 1}, but when it looked further ahead it changed its mind.` : s ? "The search has confirmed its intuition." : "It has not checked anything: that is how it misses obvious threats."}`);
}
function nueva() { t = Array(42).fill(0); turno = empieza; pasado = -1; acabada = false; piensa.replaceChildren(); rotulo.textContent = ""; pintar(); if (turno) { ver(); L.leer("You start: choose a column. Your pieces are the yellow ones."); } else responde(); }
L.controles.append(el("div", { className: "control ancho-total detalle" }, "How much it thinks before moving", nivel.nodo), fila(boton("New game", nueva, true), boton("Let it start", () => { empieza = false; nueva(); empieza = true; }), boton("What would you do?", () => { if (acabada || !turno) return; ver(); L.leer(`In your place I would play column ${mejor(pensado) + 1}.`); })));
nueva();
