// Cuatro en raya contra la red de proyectos/cuatro-en-raya.
import { lamina, segmentos, boton, fila, el, num, pct, leyenda, plural } from "./base.js";
import { buscar, opinar, legales, poner, lineaDe, caida } from "../js/modelo-raya.js";
const L = lamina("raya", "Juega contra una red que aprendió sola");
let t, turno, pasado, acabada, pensado, empieza = true; // t: visto por quien mueve. turno: true si te toca a ti.
const tablero = el("div", { className: "raya" }), columnas = Array.from({ length: 7 }, (_, c) => { const b = el("button", { type: "button" }); b.addEventListener("click", () => jugar(c)); b.append(...Array.from({ length: 6 }, () => el("i"))); tablero.append(b); return b; });
const piensa = el("div", { className: "raya-piensa" }), rotulo = el("p", { className: "rotulo" }); L.vista.append(tablero, el("div", { className: "detalle" }, rotulo, piensa, leyenda([[1, "Visitas de la búsqueda"], [3, "Intuición de la red"]])));
const nivel = segmentos("Cuánto piensa", [["0", "Nada: solo intuición"], ["60", "Mira 60 posiciones"], ["600", "Mira 600 posiciones"]], "60", () => { if (turno && !acabada) ver(); });
const mio = () => turno ? 1 : -1; // el signo de tus fichas en t
function pintar() {
  const gana = lineaDe(t, -1) ?? [];
  columnas.forEach((b, c) => {
    b.setAttribute("aria-disabled", acabada || !turno || !!t[35 + c]); // disabled soltaría el foco del teclado en cada jugada
    b.setAttribute("aria-label", `Columna ${c + 1}: ${[0, 1, 2, 3, 4, 5].map(f => t[f * 7 + c]).filter(Boolean).map(v => v === mio() ? "tuya" : "suya").join(", ") || "vacía"}`);
    [...b.children].forEach((n, k) => { const i = (5 - k) * 7 + c; n.className = !t[i] ? "" : t[i] === mio() ? "tu" : "ella"; n.classList.toggle("ultima", i === pasado); n.classList.toggle("linea", gana.includes(i)); });
  });
}
function mostrar(q, titulo) {
  pensado = q; rotulo.textContent = titulo; const total = q.visitas.reduce((a, b) => a + b, 0);
  piensa.replaceChildren(...q.visitas.map((n, c) => { const barra = (v, papel) => { const i = el("i"); i.style.height = Math.max(v * 100, 1) + "%"; i.style.background = `var(--dato-${papel})`; return i; }; const d = el("div", { title: `Columna ${c + 1}: intuición ${pct(q.P[c])}${total ? `, ${plural(n, "visita", "visitas")}` : ""}` }, barra(total ? n / total : 0, 1), barra(q.P[c], 3)); return d; }));
}
const pensar = s => s ? buscar(t, s) : { ...opinar(t), visitas: Array(7).fill(0) };
const mejor = q => { const v = q.visitas.some(Boolean) ? q.visitas : q.P; return v.indexOf(Math.max(...v)); };
const animo = v => v > .6 ? "cree que va ganando" : v > .2 ? "se ve algo mejor" : v > -.2 ? "lo ve igualado" : v > -.6 ? "se ve algo peor" : "cree que va perdiendo";
function ver() { mostrar(pensar(+nivel.valor), "Lo que haría la red en tu lugar"); }
function fin() {
  if (lineaDe(t, -1)) { acabada = true; pintar(); L.leer(turno ? `Ha hecho cuatro en raya. ${+nivel.valor ? "Bájale el nivel, o en la próxima p" : "En la próxima p"}ulsa «¿Qué harías tú?» cuando dudes.` : "¡Has ganado! Súbele el nivel."); return true; }
  if (!legales(t).length) { acabada = true; pintar(); L.leer("Tablas: el tablero está lleno."); return true; }
}
function mover(c) { pasado = caida(t, c); t = poner(t, c); turno = !turno; }
function jugar(c) { if (acabada || !turno || t[35 + c]) return; mover(c); if (!fin()) { pintar(); L.leer("Pensando…"); setTimeout(responde, 60); } }
function responde() {
  if (acabada || turno) return;
  const s = +nivel.valor, q = pensar(s), c = mejor(q), duda = q.P.indexOf(Math.max(...q.P)); mostrar(q, "Lo que ha pensado en su última jugada"); mover(c); if (fin()) return; pintar();
  const nota = s ? q.medias[c] : q.nota;
  L.leer(`Juega en la columna ${c + 1} y ${animo(nota)} (${num(nota).replace("-", "−")}, de −1 a 1). ${s && duda !== c ? `Su intuición era la ${duda + 1}, pero al mirar más adelante ha cambiado de idea.` : s ? "La búsqueda ha confirmado su intuición." : "No ha comprobado nada: así se le escapan amenazas evidentes."}`);
}
function nueva() { t = Array(42).fill(0); turno = empieza; pasado = -1; acabada = false; piensa.replaceChildren(); rotulo.textContent = ""; pintar(); if (turno) { ver(); L.leer("Empiezas tú: elige una columna. Tus fichas son las amarillas."); } else responde(); }
L.controles.append(el("div", { className: "control ancho-total detalle" }, "Cuánto piensa antes de mover", nivel.nodo), fila(boton("Partida nueva", nueva, true), boton("Que empiece ella", () => { empieza = false; nueva(); empieza = true; }), boton("¿Qué harías tú?", () => { if (acabada || !turno) return; ver(); L.leer(`En tu lugar jugaría en la columna ${mejor(pensado) + 1}.`); })));
nueva();
