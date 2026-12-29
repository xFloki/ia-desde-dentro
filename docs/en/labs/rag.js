// RAG con los documentos del módulo 13. Los vectores de E5 vienen calculados; BM25 y la fusión se calculan aquí.
import { lamina, rango, lista, segmentos, el, num } from "./base.js";
const L = lamina("rag", "¿Qué llega al modelo antes de contestar?");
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
const detalle = el("details", {}, el("summary", { textContent: "Ver lo que recibe el modelo" }), prompt);
L.vista.append(ul, detalle);
const cual = lista("Pregunta", [...preguntas.map((p, i) => [String(i), p.pregunta]), ["propia", "Escribir la mía"]], () => { caja.hidden = cual.valor !== "propia"; if (!caja.hidden) texto.focus(); pintar(); });
const texto = el("input", { type: "text", value: "¿Qué significa el error E-417?" }); texto.addEventListener("input", () => pintar());
const caja = el("label", { className: "control ancho-total", hidden: true }, "Tu pregunta", texto, el("small", { textContent: "Con preguntas tuyas solo funciona la búsqueda por palabras: calcular el vector pide un modelo que esta página no carga." }));
const trocear = segmentos("Troceado", [["frase", "Por frases"], ["parrafo", "Por párrafos"], ["documento", "Documento entero"]], "parrafo", () => pintar());
const modo = segmentos("Búsqueda", [["lexico", "Por palabras"], ["semantico", "Por significado"], ["hibrido", "Híbrida"]], "semantico", () => pintar());
const k = rango("Trozos que se envían", { min: 1, max: 5, valor: 3 }, () => pintar());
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
  ul.replaceChildren(...mejores.map(([nota, i], n) => el("li", { className: bueno(T[i]) ? "bueno" : "" }, el("span", { className: "meta" }, el("b", { textContent: `[${n + 1}] ${T[i].titulo}` }), el("span", { textContent: `${bueno(T[i]) ? "✓ Contiene el dato. " : ""}Nota ${num(nota, m === "hibrido" ? 4 : 2)}` })), extracto(T[i].texto, bueno(T[i]) ? P.clave : ""))));
  if (!mejores.length) ul.replaceChildren(el("li", { textContent: "Ningún trozo comparte palabras con la pregunta." }));
  prompt.textContent = `Responde solo con los fragmentos. Cita cada afirmación con su número. Si la respuesta no está, dilo.\n\n${mejores.map(([, i], n) => `<fragmento id="${n + 1}" fuente="${T[i].doc}">\n${T[i].texto}\n</fragmento>`).join("\n")}\n\nPregunta: ${q}`;
  const puesto = P ? todo.findIndex(([, i]) => bueno(T[i])) + 1 : 0, letras = mejores.reduce((a, [, i]) => a + T[i].texto.length, 0);
  L.leer(!P ? `Van al modelo ${letras} letras de los documentos. Con una pregunta tuya no sabemos cuál era el trozo bueno: decídelo tú.`
    : puesto && puesto <= k.valor ? `La respuesta es «${P.respuesta}» y está en el trozo ${puesto}. El modelo puede contestar, y lee ${letras} letras para hacerlo.`
    : `La respuesta, «${P.respuesta}», ${puesto ? `ha quedado en el puesto ${puesto} y no se envía` : "no aparece en ningún trozo encontrado"}. El modelo no puede acertar, por bueno que sea.`);
}
L.controles.append(Object.assign(cual.nodo, { className: "control ancho-total" }), caja, el("div", { className: "control" }, "Troceado", trocear.nodo), el("div", { className: "control" }, "Búsqueda", modo.nodo), k.nodo);
pintar();
