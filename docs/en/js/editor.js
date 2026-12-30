// Editor de Python con ejercicios que se corrigen solos.
//   montarEditor(nodo, { id, inicial, pruebas, solucion, pista, previo, alCambiar, alCorrer, alResolver }) → { codigo, resuelto }
//   leerCodigo(id): lo último que pasó las pruebas. ejecutar(codigo, { previo, alImprimir }): Python sin editor.
import { el } from "./web.js";
import { LIMITE, parar, pedir } from "./python.js";
import { T, explicar } from "./editor-textos.js";

// ---------------------------------------------------------------- lo que se guarda, solo en este navegador
const leer = k => { try { return JSON.parse(localStorage.getItem(k)) ?? {}; } catch { return {}; } };
const anotar = (k, id, v) => { const t = leer(k); if (v === undefined) delete t[id]; else t[id] = v; try { localStorage.setItem(k, JSON.stringify(t)); } catch {} };
export const resueltos = () => leer("iadd-practica");             // { "05/coseno": true }
export const leerCodigo = id => leer("iadd-practica-codigo")[id] ?? null; // lo último que pasó las pruebas
const borrador = id => leer("iadd-practica-borrador")[id];

export async function ejecutar(codigo, { previo, alImprimir, limite } = {}) {
  let r; try { r = await pedir({ codigo, previo, ensenar: false }, { alImprimir, limite }); } catch (f) { throw Object.assign(new Error(T.fallo(f, LIMITE)), f); }
  if (r.error) throw Object.assign(new Error(resumen(r.error)), { motivo: "python", ...r.error });
  return r.valor;
}
const resumen = e => `${e.linea ? T.enLinea(e.linea) + " " : ""}${explicar(e) ?? ""} (${e.tipo}: ${e.mensaje})`;

// ---------------------------------------------------------------- color
const CLAVES = "and as assert async await break class continue def del elif else except finally for from if import in is lambda not or pass raise return try while with yield None True False".split(" ").join("|");
const PIEZAS = new RegExp(`(?<c>#[^\\n]*)|(?<s>[rfb]?"""[^]*?(?:"""|$)|[rfb]?'''[^]*?(?:'''|$)|[rfb]?"(?:\\\\.|[^"\\\\\\n])*"?|[rfb]?'(?:\\\\.|[^'\\\\\\n])*'?)|(?<n>\\b\\d[\\d_.]*(?:e-?\\d+)?\\b)|(?<k>\\b(?:${CLAVES})\\b)`, "g");
export function colorear(codigo) {
  const trozos = []; let fin = 0;
  for (const m of codigo.matchAll(PIEZAS)) {
    const clase = Object.keys(m.groups).find(k => m.groups[k] !== undefined);
    trozos.push(codigo.slice(fin, m.index), clase === "s" ? m[0] : el("span", { className: "cod-" + clase, textContent: m[0] })); fin = m.index + m[0].length;
  }
  return [...trozos, codigo.slice(fin)];
}

// ---------------------------------------------------------------- la caja donde se escribe
// Un textarea transparente encima del mismo texto en color: el cursor, la selección y el teclado del móvil son los del navegador.
function caja(inicial, etiqueta, alCambiar, alEjecutar) {
  const texto = el("textarea", { className: "editor-texto", value: inicial, spellcheck: false, autocomplete: "off", wrap: "off" });
  texto.setAttribute("autocapitalize", "off"); texto.setAttribute("autocorrect", "off"); texto.setAttribute("aria-label", etiqueta);
  const color = el("pre", { className: "editor-color" }), numeros = el("div", { className: "editor-numeros" });
  color.setAttribute("aria-hidden", "true"); numeros.setAttribute("aria-hidden", "true");
  const nodo = el("div", { className: "editor-caja" }, numeros, el("div", { className: "editor-hoja" }, color, texto));
  let marcada = 0;
  const pintar = () => {
    color.replaceChildren(...colorear(texto.value), "\n");
    const n = texto.value.split("\n").length;
    numeros.replaceChildren(...Array.from({ length: n }, (_, i) => el("span", { textContent: i + 1, className: i + 1 === marcada ? "mal" : "" })));
  };
  const poner = (desde, hasta, nuevo) => { // execCommand conserva el deshacer; si el navegador no lo tiene, se escribe a mano
    texto.focus(); texto.setSelectionRange(desde, hasta);
    if (!(nuevo ? document.execCommand("insertText", false, nuevo) : desde === hasta || document.execCommand("delete"))) { texto.setRangeText(nuevo, desde, hasta, "end"); texto.dispatchEvent(new Event("input")); }
  };
  let libre = false; // tras Escape, el tabulador vuelve a servir para salir del editor
  texto.addEventListener("input", () => { marcada = 0; pintar(); alCambiar(texto.value); });
  texto.addEventListener("blur", () => { libre = false; });
  texto.addEventListener("keydown", e => {
    const { selectionStart: a, selectionEnd: b, value: v } = texto, inicio = v.lastIndexOf("\n", a - 1) + 1;
    if (e.isComposing) return;
    if (e.key === "Escape") { libre = true; return; }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); alEjecutar(); return; }
    if (e.key === "Tab" && !libre && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      if (a === b && !e.shiftKey) return poner(a, b, " ".repeat(4 - (a - inicio) % 4));
      const fin = b > a && v[b - 1] === "\n" ? b - 1 : b, viejo = v.slice(inicio, fin), nuevo = viejo.replace(/^.*$/gm, l => e.shiftKey ? l.replace(/^ {1,4}/, "") : l && "    " + l);
      if (nuevo === viejo) return;
      poner(inicio, fin, nuevo);
      if (a !== b) texto.setSelectionRange(inicio, inicio + nuevo.length);
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault(); const linea = v.slice(inicio, a), sangria = linea.match(/^ */)[0];
      poner(a, b, "\n" + sangria + (/:\s*(#.*)?$/.test(linea) ? "    " : ""));
    } else if (e.key === "Backspace" && a === b && a > inicio && !/[^ ]/.test(v.slice(inicio, a))) {
      e.preventDefault(); poner(a - ((a - inicio - 1) % 4 + 1), a, "");
    }
  });
  pintar();
  return { nodo, texto, marcar(l) { marcada = l ?? 0; pintar(); }, cambiar(nuevo) { poner(0, texto.value.length, nuevo); } };
}

// ---------------------------------------------------------------- el ejercicio completo
let cuenta = 0;
export function montarEditor(nodo, { id, inicial, pruebas = [], solucion, pista, previo, titulo, alCambiar, alCorrer, alResolver }) {
  const n = ++cuenta, guardado = borrador(id);
  let resuelto = !!resueltos()[id], ocupado = false;
  const c = caja(guardado ?? inicial, T.etiqueta(titulo), v => { anotar("iadd-practica-borrador", id, v === inicial ? undefined : v); bVolver.hidden = v === inicial; alCambiar?.(v); }, () => correr(pruebas.length > 0));
  const boton = (texto, alPulsar, clase = "") => el("button", { type: "button", className: `boton ${clase}`, textContent: texto, onclick: alPulsar });
  const bProbar = boton(T.comprobar, () => correr(true), "boton-principal"), bCorrer = boton(T.ejecutar, () => correr(false), pruebas.length ? "" : "boton-principal");
  const bParar = boton(T.parar, parar); bParar.hidden = true;
  const bVolver = boton(T.volver, () => c.cambiar(inicial)); bVolver.hidden = c.texto.value === inicial;
  const salida = el("pre", { className: "editor-salida noche", hidden: true, tabIndex: 0 }); salida.setAttribute("aria-label", T.salida);
  const estado = el("p", { className: "editor-estado" }); estado.setAttribute("role", "status");
  const lista = el("ul", { className: "editor-pruebas", hidden: true });
  const sello = el("span", { className: "editor-hecho", textContent: T.hecho, hidden: !resuelto });
  const ayudas = el("div", { className: "fila editor-ayudas" });
  const abrible = (texto, contenido) => {
    const caja = el("div", { className: "editor-ayuda", hidden: true, id: `editor-${n}-${ayudas.childElementCount}` }, contenido);
    const b = boton(texto, () => { caja.hidden = !caja.hidden; b.setAttribute("aria-expanded", !caja.hidden); });
    b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", caja.id); ayudas.append(b); return caja;
  };
  const cajas = [];
  if (pista) cajas.push(abrible(T.pista, el("p", { innerHTML: pista }))); // la pista la escribe el curso, ya en HTML
  if (solucion) cajas.push(abrible(T.solucion, el("pre", { tabIndex: 0 }, el("code", {}, ...colorear(solucion)))));

  async function correr(conPruebas) {
    if (ocupado) return;
    ocupado = true; const codigo = c.texto.value;
    c.marcar(0); salida.textContent = ""; salida.hidden = lista.hidden = true; estado.className = "editor-estado"; estado.textContent = T.enCola;
    bProbar.disabled = bCorrer.disabled = true; bParar.hidden = false;
    try {
      const r = await pedir({ codigo, previo, pruebas: conPruebas ? pruebas : null }, {
        alCargar: () => { estado.textContent = T.cargando; }, alEmpezar: () => { estado.textContent = T.corriendo; },
        alImprimir: t => { salida.hidden = false; salida.append(t); salida.scrollTop = salida.scrollHeight; },
      });
      contar(r, conPruebas, codigo); alCorrer?.(codigo);
    } catch (f) { if (!f?.motivo) throw f; estado.classList.add("mal"); estado.textContent = T.fallo(f, LIMITE); }
    finally { ocupado = false; bProbar.disabled = bCorrer.disabled = false; bParar.hidden = true; }
  }
  function contar(r, conPruebas, codigo) {
    if (r.error) {
      if (c.texto.value === codigo) c.marcar(r.error.linea);
      estado.classList.add("mal"); estado.replaceChildren(...error(r.error)); return;
    }
    if (!conPruebas) { estado.textContent = salida.hidden ? T.sinSalida : T.acabado; return; }
    lista.replaceChildren(...r.pruebas.map((p, i) => {
      const li = el("li", { className: p.bien ? "bien" : "mal" }, el("span", { className: "oculto", textContent: p.bien ? T.pasa : T.noPasa }), el("span", { textContent: pruebas[i][0] }));
      if (!p.bien) li.append(el("div", { className: "editor-detalle" }, ...detalle(p)));
      return li;
    }));
    lista.hidden = false;
    const bien = r.pruebas.filter(p => p.bien).length, todas = bien === r.pruebas.length;
    estado.classList.add(todas ? "bien" : "mal"); estado.textContent = todas ? T.resuelto : T.faltan(bien, r.pruebas.length);
    if (!todas) return;
    anotar("iadd-practica-codigo", id, codigo); anotar("iadd-practica", id, true);
    resuelto = true; sello.hidden = false;
    document.dispatchEvent(new CustomEvent("practica-resuelta", { detail: { id } }));
    alResolver?.(codigo);
  }
  const error = e => [el("span", { textContent: `${e.linea ? T.enLinea(e.linea) + " " : ""}${explicar(e) ?? T.errorRaro} ` }), el("code", { textContent: `${e.tipo}: ${e.mensaje}` })];
  const par = (a, b) => el("dl", {}, el("dt", { textContent: T.sale }), el("dd", { textContent: a }), el("dt", { textContent: T.esperaba }), el("dd", { textContent: b }));
  function detalle(p) {
    if (p.motivo === "error") return error(p.error);
    if (p.motivo === "nada") return [T.nada];
    if (p.motivo === "forma") return [T.forma, par(p.obtenido, p.esperado)];
    return p.motivo === "valor" ? [par(p.obtenido, p.esperado)] : [];
  }

  nodo.classList.add("editor");
  nodo.replaceChildren(sello, c.nodo, el("div", { className: "fila editor-botones" }, ...(pruebas.length ? [bProbar] : []), bCorrer, bParar, bVolver), estado, lista, salida, ayudas, ...cajas);
  return { get codigo() { return c.texto.value; }, get resuelto() { return resuelto; }, correr };
}

// ---------------------------------------------------------------- los ejercicios de una lección
const sitios = [...document.querySelectorAll("[data-practica]")];
if (sitios.length) {
  const modulo = sitios[0].dataset.practica.split("/")[0], datos = document.documentElement.lang === "es" ? modulo : `${modulo}.${document.documentElement.lang}`;
  const r = await fetch(new URL(`../../datos/practica/${datos}.json`, import.meta.url)), ejercicios = r.ok ? await r.json() : {};
  for (const s of sitios) if (ejercicios[s.dataset.practica]) montarEditor(s, { id: s.dataset.practica, ...ejercicios[s.dataset.practica] });
}
