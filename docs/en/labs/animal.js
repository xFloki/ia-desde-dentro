// Piensa en un animal y contesta. Se ve cómo cambian las probabilidades y por qué elige cada pregunta.
// Si falla, le dices cuál era y lo aprende; lo que le enseñas se queda en este navegador.
import { lamina, boton, lienzo, el, pct, num, segmentos, quieto, plural } from "./base.js";
import { Adivino, FIABLE, bits, articulo } from "../js/animal.js";
const L = lamina("animal", "Piensa en un animal");
const datos = await (await fetch(new URL("../../datos/animales.json", import.meta.url))).json();
const claves = Object.keys(datos.preguntas), textos = Object.values(datos.preguntas), GUARDA = "ia-animales-aprendidos";
const leidos = () => { try { return JSON.parse(localStorage.getItem(GUARDA)) ?? {}; } catch { return {}; } };
let aprendidos = leidos(), fiable = FIABLE, juego, q = null, estado = "pregunta", visto = new Map();

const pregunta = el("p", { className: "pregunta-animal" });
const botones = el("div", { className: "fila respuestas-animal" });
const nombre = el("input", { type: "text", className: "nombre-animal", placeholder: "por ejemplo, nutria", maxLength: 30 });
nombre.setAttribute("aria-label", "¿En qué animal pensabas?");
nombre.addEventListener("keydown", e => { if (e.key === "Enter" && estado === "fallo") aprender(nombre.value); });
const V = lienzo(L.vista, { proporcion: innerWidth < 480 ? 1.5 : innerWidth < 640 ? 1.05 : .46, maximo: 900, etiqueta: "Los animales más probables y lo que vale cada pregunta posible" }, dibujar);
L.vista.prepend(pregunta, botones);

function todos() { return { ...datos.animales, ...aprendidos }; }
function empezar() {
  juego = new Adivino(todos(), fiable); estado = "pregunta"; visto = new Map(); avanzar();
  const n = juego.nombres.length, tuyos = Object.keys(aprendidos).filter(a => !(a in datos.animales)).length;
  L.leer(`Piensa en un animal, sin decirlo. Conozco ${n}${tuyos ? ` (${tuyos} me los enseñaste tú)` : ""}: para distinguirlos harían falta unas ${num(Math.log2(n), 1)} preguntas de sí o no, si cada una partiera en dos mitades justas.`);
}
function avanzar() {
  q = juego.siguiente();
  if (q === null) return adivinar();
  pregunta.textContent = `${juego.hechas.length + 1}. ${textos[q]}`;
  botones.replaceChildren(boton("Sí", () => contestar(true), true), boton("No", () => contestar(false)), boton("No sé", () => contestar(null)));
  V.pintar(); animar();
}
function contestar(si) {
  const antes = bits(juego.p), vale = juego.ganancia(q);
  if (si === null) { juego.noSe(q); L.leer("Vale, esa la dejo. No cambio de idea, y paso a la siguiente que más enseña."); return avanzar(); }
  juego.responder(q, si);
  const ahora = bits(juego.p);
  L.leer(`Esperaba ganar ${num(vale, 2)} bits con esa pregunta y he ganado ${num(antes - ahora, 2)}. Antes dudaba como entre ${Math.round(2 ** antes)} animales igual de probables; ahora, como entre ${Math.max(1, Math.round(2 ** ahora))}.`);
  avanzar();
}
function adivinar() {
  const [[a, p]] = juego.ranking(1); estado = "adivina";
  pregunta.textContent = `¿Es ${articulo(a)}?`;
  botones.replaceChildren(boton("¡Sí!", () => { estado = "fin"; pregunta.textContent = `¡Lo sabía! ${articulo(a)[0].toUpperCase() + articulo(a).slice(1)}, con ${plural(juego.hechas.length, "pregunta", "preguntas")}.`; botones.replaceChildren(boton("Otra vez", empezar, true)); L.leer(`Estaba seguro al ${pct(p)}. Cada respuesta ha multiplicado la probabilidad de cada animal por lo bien que encaja con él.`); V.pintar(); }, true),
    boton("No", fallo));
  L.leer(`Me lanzo: ${articulo(a)}, seguro al ${pct(p)}. ${juego.hechas.length >= 20 ? "Ya van veinte preguntas." : p < .9 ? "No me quedan preguntas que ayuden." : "Paso del 90 %, así que no pregunto más."}`);
  V.pintar(); animar();
}
function fallo() {
  estado = "fallo";
  const otros = juego.ranking(4).slice(1).map(([x]) => x).join(", ");
  pregunta.textContent = "Vaya. ¿En qué animal pensabas?";
  const ensena = boton("Enséñaselo", () => aprender(nombre.value), true);
  nombre.value = "";
  botones.replaceChildren(nombre, ensena, boton("Otra vez", empezar));
  L.leer(`Mis siguientes ideas eran: ${otros}. Si me dices cuál era, me lo apunto con tus respuestas.`);
  nombre.focus({ preventScroll: true });
}
// «Un zorro» y «zorro» son el mismo animal.
const limpiar = t => t.trim().toLowerCase().replace(/\s+/g, " ").replace(/^(un|una|el|la|los|las|unos|unas) /, "");
function aprender(texto) {
  const n = limpiar(texto);
  if (!n) return L.leer("Escribe el nombre del animal.");
  const fila = [...(todos()[n] ?? claves.map(() => 0.5))], hechas = new Set(juego.hechas.map(([q]) => q));
  for (const [pq, r] of juego.hechas) if (r !== 0.5) fila[pq] = r;
  const faltan = claves.map((_, q) => q).filter(q => !hechas.has(q));
  if (!faltan.length) return guardar(n, fila, 0);
  estado = "completa"; let k = 0, contestadas = 0;
  const otra = () => {
    if (k >= faltan.length) return guardar(n, fila, contestadas);
    const q = faltan[k];
    pregunta.textContent = `Sobre ${articulo(n).replace(/^una? /, m => m === "un " ? "el " : "la ")}: ${textos[q]}`;
    const di = v => () => { if (v !== null) { fila[q] = v; contestadas++; } k++; otra(); };
    botones.replaceChildren(boton("Sí", di(1), true), boton("No", di(0)), boton("No sé", di(null)), boton("Guardar ya", () => guardar(n, fila, contestadas)));
    L.leer(`${faltan.length - k === 1 ? "Me queda 1 pregunta que no te hice" : `Me quedan ${faltan.length - k} preguntas que no te hice`}. Con ellas lo encontraré casi siempre; sin ellas, unas dos veces de cada tres.`);
  };
  otra();
}
function guardar(n, fila, contestadas) {
  aprendidos = { ...aprendidos, [n]: fila };
  try { localStorage.setItem(GUARDA, JSON.stringify(aprendidos)); } catch { /* sin almacenamiento: dura hasta cerrar la página */ }
  const nuevo = !(n in datos.animales), dudas = fila.filter(v => v === 0.5).length;
  estado = "fin"; pregunta.textContent = `Apuntado: ${articulo(n)}.`;
  botones.replaceChildren(boton("Otra vez", empezar, true));
  const gemelo = Object.entries(todos()).find(([a, f]) => a !== n && f.every((v, q) => v === fila[q]))?.[0];
  L.leer(gemelo ? `Para mis preguntas, ${articulo(n)} y ${articulo(gemelo)} son iguales: no podré distinguirlos hasta que haya una pregunta que los separe.`
    : nuevo ? `${dudas ? `De ${dudas} preguntas no sé la respuesta y las dejo a medias. ` : ""}Piensa otra vez en ${articulo(n)} y mira si ahora lo encuentra.`
    : `Ya conocía ${articulo(n)}, pero ahora uso tus respuestas en vez de las mías. Si contestaste distinto de lo que yo creía, quizá el que se equivocaba era yo.`);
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
  g.fillStyle = T.suave; g.textAlign = "left"; g.fillText("Lo que creo ahora", 0, 9);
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
  const cand = estado === "pregunta" ? juego.candidatas().slice(0, vertical ? 3 : 5) : [];
  g.fillStyle = T.suave; g.textAlign = "left";
  g.fillText(cand.length ? "Lo que promete cada pregunta" : "Lo que me has contestado", ox, oy + 9);
  if (!cand.length) { // fuera de las preguntas, ese hueco enseña las respuestas: por eso cree lo que cree
    const lineas = Math.max(1, Math.floor(alto2 / 22)), hechas = juego.hechas.slice(-lineas);
    g.font = "500 13px Gabarito, sans-serif"; g.textBaseline = "top";
    hechas.forEach(([pq, r], k) => { const y = oy + arriba + k * 22, dice = r === 1 ? "sí" : r === 0 ? "no" : "no sé"; g.fillStyle = T.tinta; g.fillText(dice, ox, y); g.fillStyle = T.suave; g.fillText(recorta(g, textos[pq], ancho2 - 46), ox + 42, y); });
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

const modo = segmentos("Si contesto mal", [["perdona", "Me perdona errores"], ["tacha", "Tacha sin piedad"]], "perdona", v => { fiable = v === "perdona" ? FIABLE : 0.999; empezar(); });
L.controles.append(modo.nodo, el("div", { className: "fila" }, boton("Empezar otra vez", empezar),
  boton("Olvidar lo que le enseñé", () => { aprendidos = {}; try { localStorage.removeItem(GUARDA); } catch { /* nada */ } empezar(); })));
empezar();
