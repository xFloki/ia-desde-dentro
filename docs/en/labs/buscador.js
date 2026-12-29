// Arma el buscador: trozos, título, palabras o significado, reordenar. 14 preguntas dicen si mejora.
import { lamina, segmentos, el, quieto } from "./base.js";
const L = lamina("buscador", "Arma tu buscador y mira cuántas acierta");
const datos = await (await fetch(new URL("../../datos/rag-avanzado.json", import.meta.url))).json();
let vista = 0;
const trozo = segmentos("Trozos", [["frase", "Frases sueltas"], ["parrafo", "Párrafos"]], "frase", () => pintar());
const titulo = segmentos("Título del documento en cada trozo", [["0", "No"], ["1", "Sí"]], "0", () => pintar());
const modo = segmentos("Buscar por", [["lexico", "Palabras"], ["semantico", "Significado"], ["hibrido", "Las dos"]], "semantico", () => pintar());
const reordena = segmentos("Reordenar los diez primeros", [["0", "No"], ["1", "Sí"]], "0", () => pintar());
const grupo = (t, s) => el("div", { className: "control" }, t, s.nodo);
L.controles.append(grupo("Trozos", trozo), grupo("Título del documento en cada trozo", titulo), grupo("Buscar por", modo), grupo("Reordenar los diez primeros", reordena));
const cuentas = el("dl", { className: "cuentas-escala" }), lista = el("ul", { className: "preguntas-rag" }), detalle = el("div", { className: "detalle-rag" });
L.vista.append(cuentas, lista, detalle);
const puesto = (filas, i, ts) => { const k = filas[i].findIndex(j => ts[j][1].includes(datos.preguntas[i][1])); return k < 0 ? 0 : k + 1; };
const resaltar = (texto, clave) => { const i = texto.indexOf(clave); return i < 0 ? [texto] : [texto.slice(0, i), el("mark", { textContent: clave }), texto.slice(i + clave.length)]; };
let antes = null, ultima = "", cambio = "";
function pintar() {
  if (trozo.valor === "frase" && reordena.valor === "1") reordena.valor = "0";
  reordena.nodo.querySelectorAll("button")[1].disabled = trozo.valor === "frase";
  const clave = `${trozo.valor}-${titulo.valor}-${modo.valor}-${reordena.valor}`, filas = datos.busquedas[clave], ts = datos.trozos[trozo.valor];
  const puestos = filas.map((_, i) => puesto(filas, i, ts)), primero = puestos.filter(p => p === 1).length, tres = puestos.filter(p => p > 0).length;
  cuentas.replaceChildren(el("dt", { textContent: "El primero es el bueno" }), el("dd", { textContent: `${primero} de 14` }), el("dt", { textContent: "Está entre los tres primeros" }), el("dd", { textContent: `${tres} de 14` }));
  lista.replaceChildren(...datos.preguntas.map(([q], i) => { const p = puestos[i], b = el("button", { type: "button", className: `pregunta-rag en${p}` }, el("span", { className: "puesto-rag", textContent: p ? `${p}.º` : "—" }), q); b.setAttribute("aria-pressed", i === vista); b.addEventListener("click", () => { vista = i; pintar(); lista.children[i].firstChild.focus({ preventScroll: true }); detalle.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" }); }); return el("li", {}, b); }));
  const [q, dato] = datos.preguntas[vista];
  detalle.replaceChildren(el("p", { className: "pide-rag" }, "Lo que encuentra para «", el("b", { textContent: q }), "»:"), el("ol", {}, ...filas[vista].map(j => el("li", {}, el("span", { className: "fuente-rag", textContent: ts[j][0] }), " ", ...resaltar(ts[j][1], dato)))));
  if (clave !== ultima) { cambio = antes == null ? "" : primero > antes ? ` Con este cambio acierta ${primero - antes} más a la primera.` : primero < antes ? ` Con este cambio acierta ${antes - primero} menos a la primera.` : " Este cambio no mueve el primer puesto."; antes = primero; ultima = clave; }
  const nota = modo.valor === "lexico" && titulo.valor === "1" ? " La búsqueda por palabras ya lee el título siempre: el botón solo cambia los vectores." : trozo.valor === "frase" ? " Reordenar solo se puede con párrafos." : "";
  L.leer(`El dato está en el primer resultado en ${primero} de 14 preguntas.${cambio}${nota} Toca una pregunta para ver qué ha traído.`);
}
pintar();
