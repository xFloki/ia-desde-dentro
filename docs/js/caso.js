// Un caso: la IA falla, se piden pruebas, se señala la causa y se arregla con código.
import { el } from "./web.js";
import { montarEditor, ejecutar, leerCodigo } from "./editor.js";
import { preparado } from "./python.js";
import { dibujar } from "./casos-vistas.js";

const T = {
  ahora: "La IA, ahora mismo", elige: "Pruébala con", pedir: "Hacer esta prueba", volver: "Volver al caso",
  quedan: n => n === 0 ? "No te quedan pruebas. Señala a un sospechoso: si te equivocas, tendrás una más." : n === 1 ? "Te queda una prueba. Elige bien." : `Te quedan ${n} pruebas. Elige bien: algunas no llevan a ninguna parte.`,
  todas: "Ya has hecho todas las pruebas. Señala a un sospechoso.",
  yaEsta: "Ya sabes qué era. Puedes hacer las pruebas que te faltan sin gastar nada.",
  acusar: "Es esto", noEs: "No es esto.", unaMas: "Tienes una prueba más.", esEsto: "Lo has encontrado. Ahora toca arreglarlo.", culpable: "Era esto",
  antes: "Antes", despues: "Con tu arreglo", cual: "Qué IA se ve", sinArreglo: "Cambia el código y pulsa «Comprobar» o «Ejecutar». Aquí verás qué hace la IA con tu arreglo.",
  cargando: "Preparando Python. La primera vez tarda unos segundos.", corriendo: "La IA está probando tu arreglo…", roto: f => `La IA no arranca con este código. ${f}`, lento: "Tarda demasiado. ¿Hay un bucle que no termina?",
  otraVez: "Empezar el caso de nuevo", titulo: "El arreglo",
  nota: (pruebas, fallos) => fallos === 0 ? (pruebas === 0 ? "Caso cerrado a la primera y sin pedir ni una prueba." : pruebas === 1 ? "Caso cerrado a la primera, con una sola prueba." : `Caso cerrado a la primera, con ${pruebas} pruebas.`)
    : fallos === 1 ? `Caso cerrado, con ${pruebas} pruebas y una acusación equivocada.` : `Caso cerrado, con ${pruebas} pruebas y ${fallos} acusaciones equivocadas.`,
};
const caso = document.querySelector("[data-caso]"), slug = caso.dataset.caso, idioma = document.documentElement.lang === "es" ? "" : "." + document.documentElement.lang;
const traer = async nombre => { const r = await fetch(new URL(`../datos/casos/${nombre}.json`, import.meta.url)); if (!r.ok) throw new Error(nombre); return r.json(); };
const [d, muestra] = await Promise.all([traer(slug + idioma), traer(`${slug}-muestra${idioma}`)]);
const $ = id => document.getElementById(id), hueco = n => caso.querySelector(`[data-${n}]`);
const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

// ---------------------------------------------------------------- lo que llevas, solo en este navegador
const todo = () => { try { return JSON.parse(localStorage.getItem("iadd-casos")) ?? {}; } catch { return {}; } };
const e = { pistas: [], gastadas: 0, fallos: [], acusado: false, resuelto: false, ...todo()[slug] };
const guardar = () => { try { localStorage.setItem("iadd-casos", JSON.stringify({ ...todo(), [slug]: e })); } catch { /* sin almacenamiento, dura hasta cerrar la página */ } };
const quedan = () => d.gratis + e.fallos.length - e.gastadas;
const ir = nodo => { nodo.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" }); nodo.querySelector("h2").focus({ preventScroll: true }); };
const boton = (texto, alPulsar, clase = "") => el("button", { type: "button", className: `boton ${clase}`, textContent: texto, onclick: alPulsar });

// Un resultado: botones para elegir la opción, lo que se ve y qué quiere decir.
function resultado(cosa, vistas, etiqueta) {
  const lienzo = el("div", { className: "t-vistas" }), frase = el("p", { className: "t-frase" }), nodo = el("div", {}); frase.setAttribute("role", "status");
  const poner = i => { lienzo.replaceChildren(...dibujar(vistas[i])); frase.textContent = vistas[i].frase; [...(nodo.querySelector(".segmentos")?.children ?? [])].forEach((b, k) => b.setAttribute("aria-pressed", k === i)); };
  if (cosa.opciones) { const g = el("div", { className: "segmentos" }, ...cosa.opciones.map((o, i) => boton(o, () => poner(i)))); g.setAttribute("role", "group"); g.setAttribute("aria-label", etiqueta); nodo.append(g); }
  nodo.append(lienzo, frase); poner(0); return nodo;
}

// ---------------------------------------------------------------- el aviso
hueco("sintoma").replaceChildren(el("p", { className: "g-titulo", textContent: T.ahora }), resultado(d.sintoma, muestra.sintoma, T.elige));

// ---------------------------------------------------------------- la investigación
const cuenta = el("p", { className: "c-cuenta" }), lista = el("ul", { className: "c-pistas" }); cuenta.setAttribute("role", "status");
hueco("pistas").append(cuenta, lista);
const fichas = d.pistas.map(p => {
  const li = el("li", {}, el("div", {}, el("h3", { textContent: p.nombre }), el("p", { textContent: p.que })));
  const pedir = boton(T.pedir, () => { if (!e.acusado) { if (quedan() < 1) return; e.gastadas++; } e.pistas.push(p.id); guardar(); abrir(true); contar(); });
  pedir.setAttribute("aria-label", `${T.pedir}: ${p.nombre}`); li.firstChild.append(pedir); lista.append(li);
  function abrir(nueva) {
    li.className = "abierta"; pedir.remove(); const caja = el("div", { className: "c-panel noche", tabIndex: -1 }, resultado(p, muestra.pistas[p.id], p.nombre)); li.append(caja);
    if (nueva) { caja.focus({ preventScroll: true }); li.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" }); }
  }
  if (e.pistas.includes(p.id)) abrir(false); return pedir;
});
function contar() {
  cuenta.textContent = e.acusado ? (e.pistas.length < d.pistas.length ? T.yaEsta : "") : e.pistas.length === d.pistas.length ? T.todas : T.quedan(Math.max(0, Math.min(quedan(), d.pistas.length - e.pistas.length)));
  fichas.forEach(b => { b.disabled = !e.acusado && quedan() < 1; });
}

// ---------------------------------------------------------------- el veredicto
for (const li of hueco("sospechosos").children) {
  const { id } = li.dataset, nota = el("p", { className: "c-porque" }), b = boton(T.acusar, () => {
    if (id !== d.culpable) { e.fallos.push(id); guardar(); descartar(true); contar(); nota.focus(); return; }
    e.acusado = true; guardar(); acertar(); contar(); ir($("arreglo"));
  });
  nota.tabIndex = -1; const frase = el("span", {}, ...li.childNodes); b.setAttribute("aria-label", `${T.acusar}: ${frase.textContent}`); li.replaceChildren(frase, b, nota);
  const descartar = nuevo => { li.classList.add("descartado"); b.remove(); nota.replaceChildren(el("strong", { textContent: T.noEs }), " ", el("span", { innerHTML: d.no[id] }), nuevo && e.pistas.length < d.pistas.length ? " " + T.unaMas : ""); };
  const acertar = () => { li.classList.add("culpable"); nota.replaceChildren(el("strong", { textContent: T.culpable })); caso.querySelectorAll(".c-sospechosos .boton").forEach(x => x.remove()); $("arreglo").hidden = false; taller(); };
  if (e.fallos.includes(id)) descartar(false);
  if (e.acusado && id === d.culpable) queueMicrotask(acertar);
}

// ---------------------------------------------------------------- el arreglo
let montado = false;
function taller() {
  if (montado) return; montado = true;
  const panel = hueco("ahora"), vista = el("div", {}), aviso = el("p", { className: "t-aviso", hidden: true }); aviso.setAttribute("role", "status");
  const antes = resultado(d.sintoma, muestra.sintoma, T.elige); let despues = el("p", { className: "c-vacio", textContent: T.sinArreglo }), turno = 0;
  const segmentos = el("div", { className: "segmentos" }, boton(T.antes, () => ver(0)), boton(T.despues, () => ver(1))); segmentos.setAttribute("role", "group"); segmentos.setAttribute("aria-label", T.cual);
  const ver = k => { vista.replaceChildren(k ? despues : antes); [...segmentos.children].forEach((b, i) => b.setAttribute("aria-pressed", i === k)); };
  const avisar = (t, mal = false) => { aviso.textContent = t ?? ""; aviso.hidden = !t; aviso.classList.toggle("mal", mal); };
  panel.replaceChildren(segmentos, aviso, vista); ver(0);
  const previo = ["import numpy as np", d.motor, d.escena].join("\n\n\n");
  async function probar(codigo) {
    const este = ++turno, opciones = d.sintoma.opciones ?? [null]; avisar(preparado() ? T.corriendo : T.cargando);
    try {
      // Todas las opciones de una vez: la IA se entrena una sola vez por cada una.
      const r = JSON.parse(await ejecutar(`${codigo}\n\n\n"[" + ",".join(sintoma_json(o) for o in ${JSON.stringify(opciones.map(o => JSON.stringify(o)))}) + "]"`, { previo }));
      if (este !== turno) return; avisar(null); despues = resultado(d.sintoma, r, T.elige); ver(1);
    } catch (f) { if (este === turno && f.motivo !== "parado") avisar(f.motivo === "python" ? T.roto(f.message) : f.motivo === "tiempo" ? T.lento : f.message, true); }
  }
  const id = `casos/${slug}`;
  const editor = montarEditor(hueco("editor"), {
    id, inicial: d.inicial, pruebas: d.pruebas, solucion: d.solucion, pista: d.pista, previo, titulo: T.titulo, alCorrer: codigo => { probar(codigo); },
    alResolver: () => { const nuevo = !e.resuelto; e.resuelto = true; guardar(); cerrar(); if (nuevo) $("cerrado").querySelector("h2").focus({ preventScroll: true }); },
  });
  if (e.resuelto && preparado()) probar(leerCodigo(id) ?? editor.codigo);
}
function cerrar() {
  $("cerrado").hidden = false;
  hueco("nota").replaceChildren(el("p", { className: "c-nota", textContent: T.nota(e.pistas.length, e.fallos.length) }), el("p", { className: "fila" }, boton(T.otraVez, () => { const t = todo(); t[slug] = { resuelto: true, repetir: true, pistas: [], gastadas: 0, fallos: [], acusado: false }; try { localStorage.setItem("iadd-casos", JSON.stringify(t)); } catch {} location.hash = ""; location.reload(); })));
}
$("arreglo").hidden = !e.acusado; $("cerrado").hidden = true;
if (e.resuelto && e.acusado) cerrar();
contar(); caso.classList.add("en-marcha");
