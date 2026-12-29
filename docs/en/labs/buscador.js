// Arma el buscador: trozos, título, palabras o significado, reordenar. 14 preguntas dicen si mejora.
import { lamina, segmentos, el, quieto } from "./base.js";
const L = lamina("buscador", "Build your search engine and see how many it gets right");
const datos = await (await fetch(new URL("../../datos/rag-avanzado.json", import.meta.url))).json();
let vista = 0;
const trozo = segmentos("Chunks", [["frase", "Single sentences"], ["parrafo", "Paragraphs"]], "frase", () => pintar());
const titulo = segmentos("Document title in every chunk", [["0", "No"], ["1", "Yes"]], "0", () => pintar());
const modo = segmentos("Search by", [["lexico", "Words"], ["semantico", "Meaning"], ["hibrido", "Both"]], "semantico", () => pintar());
const reordena = segmentos("Rerank the first ten", [["0", "No"], ["1", "Yes"]], "0", () => pintar());
const grupo = (t, s) => el("div", { className: "control" }, t, s.nodo);
L.controles.append(grupo("Chunks", trozo), grupo("Document title in every chunk", titulo), grupo("Search by", modo), grupo("Rerank the first ten", reordena));
const enIngles = {"¿Cuántos días de vacaciones tengo?": "How many days of holiday do I have?", "He tenido un bebé, ¿cuánto tiempo puedo estar en casa?": "I have had a baby, how long can I stay at home?", "Me cambio de piso, ¿me dan algún día?": "I am moving flat, do I get a day off?", "¿La empresa me paga la factura de la luz?": "Does the company pay my electricity bill?", "¿Puedo currar un mes desde Portugal?": "Can I work from Portugal for a month?", "¿Cuánto puedo gastar en cenar durante un viaje?": "How much can I spend on dinner on a trip?", "¿Qué hago con el error E-417?": "What do I do about error E-417?", "Sale E-520, ¿reinicio?": "I get E-520, should I restart?", "Me han robado el ordenador": "My computer has been stolen", "¿Puedo pegar datos de clientes en un chatbot?": "Can I paste customer data into a chatbot?", "¿Cuándo me suben el sueldo?": "When does my salary go up?", "¿Cuánto tarda en volver el dinero al comprador?": "How long does the money take to get back to the buyer?", "¿Quién dirige el equipo Rucio?": "Who leads the Rucio team?", "¿Se puede desplegar un viernes?": "Can you deploy on a Friday?"};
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
  cuentas.replaceChildren(el("dt", { textContent: "The first one is the right one" }), el("dd", { textContent: `${primero} of 14` }), el("dt", { textContent: "It is among the first three" }), el("dd", { textContent: `${tres} of 14` }));
  lista.replaceChildren(...datos.preguntas.map(([q], i) => { const p = puestos[i], b = el("button", { type: "button", className: `pregunta-rag en${p}` }, el("span", { className: "puesto-rag", textContent: p ? `#${p}` : "—" }), enIngles[q] ?? q); b.setAttribute("aria-pressed", i === vista); b.addEventListener("click", () => { vista = i; pintar(); lista.children[i].firstChild.focus({ preventScroll: true }); detalle.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" }); }); return el("li", {}, b); }));
  const [q, dato] = datos.preguntas[vista];
  detalle.replaceChildren(el("p", { className: "pide-rag" }, "What it finds for \"", el("b", { textContent: enIngles[q] ? `${enIngles[q]} (${q})` : q }), "\":"), el("ol", {}, ...filas[vista].map(j => el("li", {}, el("span", { className: "fuente-rag", textContent: ts[j][0] }), " ", ...resaltar(ts[j][1], dato)))));
  if (clave !== ultima) { cambio = antes == null ? "" : primero > antes ? ` With this change it gets ${primero - antes} more right first time.` : primero < antes ? ` With this change it gets ${antes - primero} fewer right first time.` : " This change does not move first place."; antes = primero; ultima = clave; }
  const nota = modo.valor === "lexico" && titulo.valor === "1" ? " The word search always reads the title: the button only changes the vectors." : trozo.valor === "frase" ? " Reranking is only available with paragraphs." : "";
  L.leer(`The information is in the first result for ${primero} of 14 questions.${cambio}${nota} Touch a question to see what it brought back.`);
}
pintar();
