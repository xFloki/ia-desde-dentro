// Piensa en un animal y contesta. Se ve cómo cambian las probabilidades y por qué elige cada pregunta.
// Si falla, le dices cuál era y lo aprende; lo que le enseñas se queda en este navegador.
import { lamina, boton, lienzo, el, pct, num, segmentos, quieto, plural } from "./base.js";
import { Adivino, FIABLE, bits, articulo } from "../js/animal.js";
const L = lamina("animal", "Think of an animal");
const datos = await (await fetch(new URL("../datos/animales.json", import.meta.url))).json();
const claves = Object.keys(datos.preguntas), textos = Object.values(datos.preguntas), GUARDA = "ia-animales-aprendidos-en";
const leidos = () => { try { return JSON.parse(localStorage.getItem(GUARDA)) ?? {}; } catch { return {}; } };
let aprendidos = leidos(), fiable = FIABLE, juego, q = null, estado = "question", visto = new Map();

const pregunta = el("p", { className: "pregunta-animal" });
const botones = el("div", { className: "fila respuestas-animal" });
const nombre = el("input", { type: "text", className: "nombre-animal", placeholder: "for example, otter", maxLength: 30 });
nombre.setAttribute("aria-label", "Which animal were you thinking of?");
nombre.addEventListener("keydown", e => { if (e.key === "Enter" && estado === "fallo") aprender(nombre.value); });
const V = lienzo(L.vista, { proporcion: innerWidth < 480 ? 1.5 : innerWidth < 640 ? 1.05 : .46, maximo: 900, etiqueta: "The most likely animals and how much each possible question is worth" }, dibujar);
L.vista.prepend(pregunta, botones);

function todos() { return { ...datos.animales, ...aprendidos }; }
function empezar() {
  juego = new Adivino(todos(), fiable); estado = "question"; visto = new Map(); avanzar();
  const n = juego.nombres.length, tuyos = Object.keys(aprendidos).filter(a => !(a in datos.animales)).length;
  L.leer(`Think of an animal, without saying it. I know ${n}${tuyos ? ` (you taught me ${tuyos})` : ""}: telling them apart would take about ${num(Math.log2(n), 1)} yes-or-no questions, if each one split them into two equal halves.`);
}
function avanzar() {
  q = juego.siguiente();
  if (q === null) return adivinar();
  pregunta.textContent = `${juego.hechas.length + 1}. ${textos[q]}`;
  botones.replaceChildren(boton("Yes", () => contestar(true), true), boton("No", () => contestar(false)), boton("Don't know", () => contestar(null)));
  V.pintar(); animar();
}
function contestar(si) {
  const antes = bits(juego.p), vale = juego.ganancia(q);
  if (si === null) { juego.noSe(q); L.leer("All right, I'll leave that one. I don't change my mind, and I move on to the next one that teaches most."); return avanzar(); }
  juego.responder(q, si);
  const ahora = bits(juego.p);
  L.leer(`I expected to gain ${num(vale, 2)} bits from that question and I gained ${num(antes - ahora, 2)}. Before, my doubt was like choosing among ${Math.round(2 ** antes)} equally likely animals; now, among ${Math.max(1, Math.round(2 ** ahora))}.`);
  avanzar();
}
function adivinar() {
  const [[a, p]] = juego.ranking(1); estado = "adivina";
  pregunta.textContent = `Is it ${articulo(a)}?`;
  botones.replaceChildren(boton("Yes!", () => { estado = "fin"; pregunta.textContent = `I knew it! ${articulo(a)[0].toUpperCase() + articulo(a).slice(1)}, in ${plural(juego.hechas.length, "question", "questions")}.`; botones.replaceChildren(boton("Play again", empezar, true)); L.leer(`I was ${pct(p)} sure. Each answer has multiplied the probability of each animal by how well it fits.`); V.pintar(); }, true),
    boton("No", fallo));
  L.leer(`I'll go for it: ${articulo(a)}, ${pct(p)} sure. ${juego.hechas.length >= 20 ? "That's twenty questions already." : p < .9 ? "I have no questions left that would help." : "I'm over 90%, so I won't ask any more."}`);
  V.pintar(); animar();
}
function fallo() {
  estado = "fallo";
  const otros = juego.ranking(4).slice(1).map(([x]) => x).join(", ");
  pregunta.textContent = "Oh dear. Which animal were you thinking of?";
  const ensena = boton("Teach it", () => aprender(nombre.value), true);
  nombre.value = "";
  botones.replaceChildren(nombre, ensena, boton("Play again", empezar));
  L.leer(`My next ideas were: ${otros}. If you tell me which one it was, I'll note it down with your answers.`);
  nombre.focus({ preventScroll: true });
}
// «Un zorro» y «zorro» son el mismo animal.
const limpiar = t => t.trim().toLowerCase().replace(/\s+/g, " ").replace(/^(an?|the|some) /, "");
function aprender(texto) {
  const n = limpiar(texto);
  if (!n) return L.leer("Type the name of the animal.");
  const fila = [...(todos()[n] ?? claves.map(() => 0.5))], hechas = new Set(juego.hechas.map(([q]) => q));
  for (const [pq, r] of juego.hechas) if (r !== 0.5) fila[pq] = r;
  const faltan = claves.map((_, q) => q).filter(q => !hechas.has(q));
  if (!faltan.length) return guardar(n, fila, 0);
  estado = "completa"; let k = 0, contestadas = 0;
  const otra = () => {
    if (k >= faltan.length) return guardar(n, fila, contestadas);
    const q = faltan[k];
    pregunta.textContent = `About ${articulo(n).replace(/^an? /, "the ")}: ${textos[q]}`;
    const di = v => () => { if (v !== null) { fila[q] = v; contestadas++; } k++; otra(); };
    botones.replaceChildren(boton("Yes", di(1), true), boton("No", di(0)), boton("Don't know", di(null)), boton("Save now", () => guardar(n, fila, contestadas)));
    L.leer(`${faltan.length - k === 1 ? "I have 1 question left that I didn't ask you" : `I have ${faltan.length - k} questions left that I didn't ask you`}. With them I will almost always find it; without them, about two times out of three.`);
  };
  otra();
}
function guardar(n, fila, contestadas) {
  aprendidos = { ...aprendidos, [n]: fila };
  try { localStorage.setItem(GUARDA, JSON.stringify(aprendidos)); } catch { /* sin almacenamiento: dura hasta cerrar la página */ }
  const nuevo = !(n in datos.animales), dudas = fila.filter(v => v === 0.5).length;
  estado = "fin"; pregunta.textContent = `Noted: ${articulo(n)}.`;
  botones.replaceChildren(boton("Play again", empezar, true));
  const gemelo = Object.entries(todos()).find(([a, f]) => a !== n && f.every((v, q) => v === fila[q]))?.[0];
  L.leer(gemelo ? `As far as my questions go, ${articulo(n)} and ${articulo(gemelo)} are identical: I won't be able to tell them apart until there is a question that separates them.`
    : nuevo ? `${dudas ? `I don't know the answer to ${dudas} of the questions, so I leave those halfway. ` : ""}Think of ${articulo(n)} again and see whether it finds it now.`
    : `I already knew ${articulo(n)}, but now I'll use your answers instead of mine. If you answered differently from what I believed, perhaps I was the one who was wrong.`);
  V.pintar();
}

// Las barras se mueven hacia su valor nuevo, para que se vea qué animales suben y cuáles caen.
let tiempo = 0;
function animar() { if (quieto()) { visto = new Map(juego.ranking(999)); return V.pintar(); } tiempo = performance.now(); requestAnimationFrame(paso); }
function paso(t) { V.pintar(); if (t - tiempo < 500) requestAnimationFrame(paso); }
function dibujar(g, W, H, T) {
  if (!juego) return;
  const vertical = W < 560, top = juego.ranking(8), arriba = 24, hueco = 26;
  const ancho1 = vertical ? W : W * .56, alto1 = vertical ? H - 2 * arriba - 194 : H - arriba, fila1 = alto1 / top.length;
  g.font = "600 14px Gabarito, sans-serif"; g.textBaseline = "middle";
  g.fillStyle = T.suave; g.textAlign = "left"; g.fillText("What I think now", 0, 9);
  const x0 = Math.min(118, ancho1 * .34), largo = ancho1 - x0 - 52;
  top.forEach(([a, p], k) => {
    const y = arriba + k * fila1 + fila1 / 2, antes = visto.get(a) ?? p, v = antes + (p - antes) * Math.min(1, (performance.now() - tiempo) / 450);
    visto.set(a, v);
    g.fillStyle = T.tinta; g.textAlign = "right"; g.fillText(a, x0 - 8, y);
    g.fillStyle = T.panel2; g.fillRect(x0, y - fila1 * .32, largo, fila1 * .64);
    g.fillStyle = k ? T.fuerte : T.marcador; g.fillRect(x0, y - fila1 * .32, Math.max(2, largo * v), fila1 * .64);
    g.fillStyle = T.tinta; g.textAlign = "left"; g.fillText(pct(p), x0 + largo + 6, y);
  });
  // Por qué esta pregunta: las que quedan, con los bits que promete cada una.
  const ox = vertical ? 0 : ancho1 + hueco, oy = vertical ? alto1 + arriba + 14 : 0, ancho2 = vertical ? W : W - ox, alto2 = (vertical ? H - oy : H) - arriba;
  const cand = estado === "question" ? juego.candidatas().slice(0, vertical ? 3 : 5) : [];
  g.fillStyle = T.suave; g.textAlign = "left";
  g.fillText(cand.length ? "What each question promises" : "What you have answered", ox, oy + 9);
  if (!cand.length) { // fuera de las preguntas, ese hueco enseña las respuestas: por eso cree lo que cree
    const lineas = Math.max(1, Math.floor(alto2 / 22)), hechas = juego.hechas.slice(-lineas);
    g.font = "500 13px Gabarito, sans-serif"; g.textBaseline = "top";
    hechas.forEach(([pq, r], k) => { const y = oy + arriba + k * 22, dice = r === 1 ? "yes" : r === 0 ? "no" : "don't know"; g.fillStyle = T.tinta; g.fillText(dice, ox, y); g.fillStyle = T.suave; g.fillText(recorta(g, textos[pq], ancho2 - 46), ox + 42, y); });
    g.textBaseline = "middle"; return;
  }
  const fila2 = alto2 / (vertical ? 3 : 5), maxb = Math.max(.01, ...cand.map(([, b]) => b));
  g.font = "500 13px Gabarito, sans-serif";
  cand.forEach(([pq, b], k) => {
    const y = oy + arriba + k * fila2;
    g.fillStyle = k ? T.suave : T.tinta; g.textBaseline = "top";
    g.fillText(recorta(g, textos[pq], ancho2), ox, y + 2);
    g.fillStyle = T.panel2; g.fillRect(ox, y + 20, ancho2 - 64, 8);
    g.fillStyle = k ? T.fuerte : T.marcador; g.fillRect(ox, y + 20, (ancho2 - 64) * b / maxb, 8);
    g.fillStyle = T.tinta; g.textBaseline = "middle"; g.fillText(`${num(b, 2)} bits`, ox + ancho2 - 58, y + 24);
  });
  g.textBaseline = "middle";
}
function recorta(g, t, w) { if (g.measureText(t).width <= w) return t; while (t.length > 3 && g.measureText(t + "…").width > w) t = t.slice(0, -1); return t + "…"; }

const modo = segmentos("If I answer wrong", [["perdona", "Forgive my mistakes"], ["tacha", "Cross out without mercy"]], "perdona", v => { fiable = v === "perdona" ? FIABLE : 0.999; empezar(); });
L.controles.append(modo.nodo, el("div", { className: "fila" }, boton("Start again", empezar),
  boton("Forget what I taught it", () => { aprendidos = {}; try { localStorage.removeItem(GUARDA); } catch { /* nada */ } empezar(); })));
empezar();
