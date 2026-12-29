// Pregunta a unos documentos sin que salgan del navegador. Copia la frase que responde y enseña dónde está.
import { lamina, rango, boton, fila, elegirArchivo, leerTexto, soltarEn, el, pct, plural, quieto } from "./base.js";
import { Indice, limpiar, leerWord } from "../js/documentos.js";
const L = lamina("documentos", "Pregunta y mira de qué frase sale la respuesta");
const ejemplo = Object.entries(await fetch(new URL("../../datos/barataria.json", import.meta.url)).then(r => r.json()));
let docs = ejemplo, indice = new Indice(docs), abierto = docs[0][0], ultima = null, previa = "";
const SUGERIDAS = ["¿Qué hago con el error E-417?", "¿Cuál es el límite de hotel en Londres?", "¿Cuándo se revisa el salario?", "¿Puedo pagar con bitcoins?"];
const pregunta = el("input", { type: "text", enterKeyHint: "search", autocomplete: "off", maxLength: 200 }), forma = el("form", { className: "pregunta-doc" }, el("label", { className: "control" }, "Tu pregunta", pregunta), el("button", { type: "submit", className: "boton boton-principal", textContent: "Preguntar" }));
forma.addEventListener("submit", e => { e.preventDefault(); preguntar(pregunta.value); });
const sugeridas = el("div", { className: "fila ejemplos" }), dicho = el("blockquote", { className: "respuesta-doc" }), origen = el("p", { className: "origen-doc" }), pestanas = el("div", { className: "hojas" }), hoja = el("div", { className: "hoja", tabIndex: 0 });
hoja.setAttribute("role", "region"); hoja.setAttribute("aria-label", "Documento abierto"); pestanas.setAttribute("role", "group"); pestanas.setAttribute("aria-label", "Documentos");
L.vista.append(forma, sugeridas, dicho, origen, pestanas, hoja);
const minimo = rango("Cuánto debe parecerse para contestar", { min: 0, max: .8, paso: .05, valor: .3, formato: v => pct(v), ayuda: "Más alto: inventa menos y se calla más." }, () => { if (ultima) contestar(); });
async function abrir(archivos) {
  const buenos = archivos.filter(f => /\.(txt|md|html?|csv|docx)$/i.test(f.name) && f.size < 5e6), leidos = []; for (const f of buenos) { const t = limpiar(f.name, await (/\.docx$/i.test(f.name) ? leerWord(f).catch(() => "") : leerTexto(f))); if (t) leidos.push([f.name, t]); }
  const no = archivos.length - leidos.length, aviso = no ? ` ${plural(no, "archivo no lo he podido leer", "archivos no los he podido leer")}: valen los de Word (.docx) y los de texto (.txt, .md, .html o .csv) de menos de 5 MB. Un PDF hay que pasarlo antes a texto.` : "";
  const nuevo = leidos.length ? new Indice(leidos) : null; if (!nuevo?.trozos.length) return L.leer(`No hay nada que leer ahí.${aviso}`);
  poner(leidos, nuevo); L.leer(`${plural(leidos.length, "documento abierto", "documentos abiertos")}, en ${plural(nuevo.trozos.length, "trozo", "trozos")}. Pregunta lo que quieras: nada sale de tu navegador.${aviso}`);
}
function poner(d, i) { docs = d; indice = i; abierto = d[0][0]; ultima = null; previa = ""; pregunta.value = ""; sugeridas.hidden = d !== ejemplo; volver.hidden = d === ejemplo; pintar(); hoja.scrollTop = 0; }
const volver = boton("Volver al ejemplo", () => { poner(ejemplo, new Indice(ejemplo)); saludo(); }); volver.hidden = true;
L.controles.append(el("div", { className: "detalle" }, minimo.nodo), el("div", {}, el("p", { className: "rotulo", textContent: "Tus documentos" }), fila(elegirArchivo("Abrir archivos", { accept: ".txt,.md,.html,.htm,.csv,.docx", multiple: true }, abrir), volver)));
soltarEn(L.figura, abrir);
sugeridas.append(...SUGERIDAS.map(t => boton(t, () => { pregunta.value = t; preguntar(t); })));
function preguntar(q) {
  q = q.trim(); if (!q) return pregunta.focus();
  const completa = /^¿?\s*(y|e)\b/i.test(q) && previa ? `${previa} ${q}` : q; previa = completa; ultima = completa; contestar(true); // «¿Y en París?» se junta con la anterior
}
function contestar(mueve) {
  const r = indice.responder(ultima, minimo.valor); pintar(r, mueve);
  L.leer(r.consta ? `${ultima !== pregunta.value.trim() ? "He juntado tu pregunta con la anterior. " : ""}El trozo cubre el ${pct(r.cubre)} de lo que preguntas. La respuesta está copiada letra por letra, y marcada en el documento.` : r.cubre ? `Lo que más se parece solo cubre el ${pct(r.cubre)} de la pregunta. Prefiere callarse antes que inventar.` : "Ninguna palabra de la pregunta aparece en los documentos. Busca por palabras: prueba con otras.");
}
function pintar(r, mueve) {
  dicho.hidden = origen.hidden = !r; if (r) { dicho.className = "respuesta-doc" + (r.consta ? "" : " no"); dicho.textContent = r.consta ? r.texto : "No aparece en los documentos."; origen.textContent = r.consta ? `${r.nombre}${r.titulos ? `, ${r.titulos}` : ""}` : ""; if (r.consta) abierto = r.nombre; if (mueve && !quieto()) dicho.animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "ease-out" }); }
  pestanas.replaceChildren(...docs.map(([n]) => { const b = boton(n, () => { abierto = n; pintar(r); hoja.scrollTop = 0; }); b.setAttribute("aria-pressed", n === abierto); return b; }));
  const texto = docs.find(d => d[0] === abierto)[1];
  if (r?.consta && r.nombre === abierto) { const m = el("mark", { textContent: texto.slice(r.desde, r.desde + r.texto.length) }); hoja.replaceChildren(texto.slice(0, r.desde), m, texto.slice(r.desde + r.texto.length)); hoja.scrollTo({ top: m.offsetTop - hoja.clientHeight / 3, behavior: mueve && !quieto() ? "smooth" : "auto" }); }
  else hoja.textContent = texto;
}
const saludo = () => { pregunta.value = SUGERIDAS[0]; ultima = previa = SUGERIDAS[0]; contestar(); };
saludo();
