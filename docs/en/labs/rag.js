// RAG con los documentos del módulo 13. Los vectores de E5 vienen calculados; BM25 y la fusión se calculan aquí.
import { lamina, rango, lista, segmentos, el, num } from "./base.js";
const L = lamina("rag", "What reaches the model before it answers?");
const { d, trozos, preguntas, vectores } = await fetch(new URL("../../datos/rag.json", import.meta.url)).then(r => r.json());
const V = Int8Array.from(atob(vectores), c => c.charCodeAt(0));
const cos = (a, b) => { let s = 0, x = 0, y = 0; for (let i = 0; i < d; i++) { const u = V[a * d + i], v = V[b * d + i]; s += u * v; x += u * u; y += v * v; } return s / Math.sqrt(x * y); };
const VACIAS = new Set("a al ante con cual cuando de del desde donde e el ella en es esta este hay la las le lo los mas me mi mis muy no o para pero por puede puedo que quien se si sin sobre son su sus te tengo tiene un una y ya".split(" "));
const palabras = t => (t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []).filter(p => !VACIAS.has(p)).map(p => p.replace(/(es|s)$/, ""));
function bm25(consulta, lista, k1 = 1.5, b = .75) {
  const docs = lista.map(t => palabras(t.titulo + " " + t.texto)), media = docs.reduce((a, x) => a + x.length, 0) / docs.length;
  return docs.map(x => palabras(consulta).reduce((s, p) => { const f = x.filter(w => w === p).length, n = docs.filter(y => y.includes(p)).length; return f ? s + Math.log(1 + (docs.length - n + .5) / (n + .5)) * f * (k1 + 1) / (f + k1 * (1 - b + b * x.length / media)) : s; }, 0));
}
const ordenar = p => p.map((v, i) => [v, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
function buscar(texto, pregunta, lista, modo) {
  const lex = bm25(texto, lista), sem = pregunta ? lista.map(t => cos(pregunta.v, t.v)) : null;
  if (modo === "lexico") return ordenar(lex);
  if (modo === "semantico") return ordenar(sem);
  const total = lista.map(() => 0); for (const p of [lex, sem]) ordenar(p).forEach(([, i], puesto) => total[i] += 1 / (60 + puesto + 1));
  return ordenar(total);
}
const ul = el("ol", { className: "pasajes" }), prompt = el("pre", { className: "prompt-lab", tabIndex: 0 });
const detalle = el("details", {}, el("summary", { textContent: "See what the model receives" }), prompt);
L.vista.append(ul, detalle);
const enIngles = {"¿Cuántos días de vacaciones tengo?": "How many days of holiday do I have?", "He tenido un bebé, ¿cuánto tiempo puedo estar en casa?": "I have had a baby, how long can I stay at home?", "Me cambio de piso, ¿me dan algún día?": "I am moving flat, do I get a day off?", "¿La empresa me paga la factura de la luz?": "Does the company pay my electricity bill?", "¿Puedo currar un mes desde Portugal?": "Can I work from Portugal for a month?", "¿Cuánto puedo gastar en cenar durante un viaje?": "How much can I spend on dinner on a trip?", "¿Qué hago con el error E-417?": "What do I do about error E-417?", "Sale E-520, ¿reinicio?": "I get E-520, should I restart?", "Me han robado el ordenador": "My computer has been stolen", "¿Puedo pegar datos de clientes en un chatbot?": "Can I paste customer data into a chatbot?", "¿Cuándo me suben el sueldo?": "When does my salary go up?", "¿Cuánto tarda en volver el dinero al comprador?": "How long does the money take to get back to the buyer?", "¿Quién dirige el equipo Rucio?": "Who leads the Rucio team?", "¿Se puede desplegar un viernes?": "Can you deploy on a Friday?"};
const cual = lista("Question", [...preguntas.map((p, i) => [String(i), enIngles[p.pregunta] ?? p.pregunta]), ["propia", "Write my own"]], () => { caja.hidden = cual.valor !== "propia"; if (!caja.hidden) texto.focus(); pintar(); });
const texto = el("input", { type: "text", value: "¿Qué significa el error E-417?" }); texto.addEventListener("input", () => pintar());
const caja = el("label", { className: "control ancho-total", hidden: true }, "Your question (in Spanish, like the documents)", texto, el("small", { textContent: "With your own questions only the word search works: computing the vector needs a model that this page does not load." }));
const trocear = segmentos("Chunking", [["frase", "By sentences"], ["parrafo", "By paragraphs"], ["documento", "Whole document"]], "parrafo", () => pintar());
const modo = segmentos("Search", [["lexico", "By words"], ["semantico", "By meaning"], ["hibrido", "Hybrid"]], "semantico", () => pintar());
const k = rango("Chunks that are sent", { min: 1, max: 5, valor: 3 }, () => pintar());
const luz = preguntas.findIndex(p => /luz/.test(p.pregunta)); if (luz >= 0) cual.valor = luz;
// Enseña unas 420 letras; en el trozo bueno, siempre las que rodean al dato, con su frase marcada.
function extracto(t, clave) {
  const s = el("span", { className: "cuerpo-pasaje" }), corta = (x, n = 420) => x.length > n ? x.slice(0, n).replace(/\s+\S*$/, "") + "…" : x;
  if (!clave) { s.append(corta(t)); return s; }
  const frases = t.match(/[^.;\n]+(?:[.;](?!\s|$)[^.;\n]*)*[.;]?\s*/g), n = frases.findIndex(f => f.includes(clave));
  if (n < 0) { s.append(corta(t)); return s; }
  const antes = frases.slice(0, n).join(""), lejos = antes.length > 200;
  s.append(lejos ? "…" + frases[n - 1] : antes, el("mark", { textContent: frases[n].trimEnd() }), " " + corta(frases.slice(n + 1).join(""), lejos ? 160 : 420));
  return s;
}
function pintar() {
  const propia = cual.valor === "propia", P = propia ? null : preguntas[+cual.valor], q = propia ? texto.value : P.pregunta, m = propia ? "lexico" : modo.valor, T = trozos[trocear.valor];
  [...modo.nodo.children].forEach(b => { b.disabled = propia && b.dataset.v !== "lexico"; b.setAttribute("aria-pressed", b.dataset.v === m); });
  const todo = buscar(q, P, T, m), mejores = todo.slice(0, k.valor), bueno = t => P && t.doc === P.doc && t.texto.includes(P.clave);
  ul.replaceChildren(...mejores.map(([nota, i], n) => el("li", { className: bueno(T[i]) ? "bueno" : "" }, el("span", { className: "meta" }, el("b", { textContent: `[${n + 1}] ${T[i].titulo}` }), el("span", { textContent: `${bueno(T[i]) ? "✓ Contains the information. " : ""}Score ${num(nota, m === "hibrido" ? 4 : 2)}` })), extracto(T[i].texto, bueno(T[i]) ? P.clave : ""))));
  if (!mejores.length) ul.replaceChildren(el("li", { textContent: "No chunk shares words with the question." }));
  prompt.textContent = `Answer using only the fragments. Cite each statement with its number. If the answer is not there, say so.\n\n${mejores.map(([, i], n) => `<fragmento id="${n + 1}" fuente="${T[i].doc}">\n${T[i].texto}\n</fragmento>`).join("\n")}\n\nQuestion: ${q}`;
  const puesto = P ? todo.findIndex(([, i]) => bueno(T[i])) + 1 : 0, letras = mejores.reduce((a, [, i]) => a + T[i].texto.length, 0);
  L.leer(!P ? `The model gets ${letras} letters from the documents. With a question of yours we do not know which chunk was the right one: you decide.`
    : puesto && puesto <= k.valor ? `The answer is "${P.respuesta}" and it is in chunk ${puesto}. The model can answer, and reads ${letras} letters to do so.`
    : `The answer, "${P.respuesta}", ${puesto ? `ended up in position ${puesto} and is not sent` : "does not appear in any chunk that was found"}. The model cannot get it right, however good it is.`);
}
L.controles.append(Object.assign(cual.nodo, { className: "control ancho-total" }), caja, el("div", { className: "control" }, "Chunking", trocear.nodo), el("div", { className: "control" }, "Search", modo.nodo), k.nodo);
pintar();
