// Comportamiento común: tema, cajón del temario, índice, preguntas, copiar, términos y progreso.
import { BLOQUES } from "./temario.js";
const raiz = document.documentElement;
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };
const base = document.body.dataset.base ?? "";           // "" en la portada, "../" en modulos/
export const hechos = () => new Set(JSON.parse(leer("iadd-hechos") || "[]"));
export const enlace = slug => `${base}modulos/${slug}.html`;
export const el = (etiqueta, props = {}, ...hijos) => {
  const n = Object.assign(document.createElement(etiqueta), props);
  n.append(...hijos); return n;
};
export function listaModulos(modulos, actual) {
  const ya = hechos();
  return el("ul", { className: "modulos" }, ...modulos.map(([slug, titulo, pregunta]) => {
    const a = el("a", { href: enlace(slug) },
      el("span", { className: "n", textContent: slug.slice(0, 2) }), el("span", { className: "t", textContent: titulo }));
    if (ya.has(slug)) a.append(el("span", { className: "hecho", textContent: "✓ Hecho" }));
    if (actual === undefined) a.append(el("span", { className: "q", textContent: pregunta }));
    if (slug === actual) a.setAttribute("aria-current", "page");
    const li = el("li", {}, a); li.dataset.n = +slug.slice(0, 2); return li;
  }));
}

// Tema claro u oscuro. Emite «cambio-tema» para quien pinte en canvas.
const esOscuro = () => raiz.dataset.theme ? raiz.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
const botonTema = document.querySelector(".tema");
function pintarTema() {
  const o = esOscuro();
  botonTema.setAttribute("aria-label", o ? "Usar tema claro" : "Usar tema oscuro");
  botonTema.innerHTML = o
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2 19 19M5 19l1.8-1.8M17.2 6.8 19 5"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.8 8.8 0 0 1 9.4 3.5a8.8 8.8 0 1 0 11.1 11.1Z"/></svg>';
}
if (botonTema) {
  pintarTema();
  botonTema.addEventListener("click", () => {
    raiz.dataset.theme = esOscuro() ? "light" : "dark"; guardar("iadd-tema", raiz.dataset.theme);
    pintarTema(); document.dispatchEvent(new CustomEvent("cambio-tema"));
  });
  matchMedia("(prefers-color-scheme:dark)").addEventListener("change", () => { pintarTema(); document.dispatchEvent(new CustomEvent("cambio-tema")); });
}
export const color = nombre => getComputedStyle(raiz).getPropertyValue(nombre).trim();

// Cajón del temario: sin JS, el enlace lleva a la portada.
document.querySelector("[data-abre-temario]")?.addEventListener("click", ev => {
  ev.preventDefault();
  let d = document.querySelector(".cajon");
  if (!d) {
    d = el("dialog", { className: "cajon" });
    d.setAttribute("aria-labelledby", "cajon-t");
    d.append(el("header", {}, el("h2", { id: "cajon-t", textContent: "Temario" }), el("button", { className: "boton", type: "button", textContent: "Cerrar", onclick: () => d.close() })));
    for (const [nombre, , modulos] of BLOQUES) d.append(el("h3", { textContent: nombre }), listaModulos(modulos, document.body.dataset.modulo ?? null));
    d.addEventListener("click", e => { if (e.target === d) d.close(); });
    document.body.append(d);
  }
  d.showModal(); d.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
});

// El menú del móvil se cierra al elegir.
const menu = document.getElementById("menu");
menu?.addEventListener("click", e => { if (e.target.closest("a") && menu.matches(":popover-open")) menu.hidePopover(); });

// Índice lateral: marca el apartado que se está leyendo.
const enlaces = [...document.querySelectorAll(".indice a")];
if (enlaces.length) {
  const secciones = enlaces.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  let pendiente = false;
  const marcar = () => {
    pendiente = false;
    let i = secciones.findLastIndex(s => s && s.getBoundingClientRect().top < innerHeight * .35);
    if (innerHeight + scrollY > document.documentElement.scrollHeight - 200) i = secciones.length - 1;
    enlaces.forEach((a, j) => j === Math.max(i, 0) ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  };
  addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(marcar); } }, { passive: true });
  marcar();
}

// Preguntas: <fieldset class="pregunta-caja" data-correcta="b"> con radios y un .respuesta oculto.
function dictaminar(opcion, bien) {
  opcion.dataset.estado = bien ? "bien" : "mal"; opcion.querySelector(".veredicto")?.remove();
  opcion.append(el("span", { className: "veredicto", textContent: bien ? "✓ Correcta" : "✗ No es esta" }));
}
for (const caja of document.querySelectorAll(".pregunta-caja[data-correcta]")) {
  const respuesta = caja.querySelector(".respuesta");
  respuesta.hidden = true; respuesta.setAttribute("role", "status");
  const boton = el("button", { type: "button", className: "boton", textContent: "Comprobar", disabled: true });
  respuesta.before(el("p", { className: "fila", style: "margin:1rem 0 0" }, boton));
  caja.addEventListener("change", () => { boton.disabled = false; caja.querySelectorAll(".opcion").forEach(o => { o.removeAttribute("data-estado"); o.querySelector(".veredicto")?.remove(); }); });
  boton.addEventListener("click", () => {
    const r = caja.querySelector("input:checked"); if (!r) return;
    dictaminar(r.closest(".opcion"), r.value === caja.dataset.correcta);
    if (caja.dataset.revela !== "al-acertar" || r.value === caja.dataset.correcta) {
      dictaminar(caja.querySelector(`input[value="${caja.dataset.correcta}"]`).closest(".opcion"), true);
      respuesta.hidden = false;
      caja.dispatchEvent(new CustomEvent("respondida", { bubbles: true }));
    }
  });
}

// Copiar comandos
for (const pre of document.querySelectorAll(".terminal")) {
  const b = el("button", { type: "button", className: "boton copiar", textContent: "Copiar" });
  const texto = pre.textContent.replace(/^\$ /gm, "").trim();
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(texto); b.textContent = "Copiado"; } catch { b.textContent = "Selecciónalo"; getSelection().selectAllChildren(pre.querySelector("code")); }
    setTimeout(() => b.textContent = "Copiar", 1800);
  });
  pre.append(b);
}

// Términos con definición al pulsar
for (const t of document.querySelectorAll(".termino[data-def]")) {
  t.type = "button";
  t.addEventListener("click", () => {
    const d = el("div", { className: "definicion", textContent: t.dataset.def, popover: "auto" });
    d.setAttribute("role", "note"); t.after(d); d.showPopover();
    const r = t.getBoundingClientRect(), c = d.getBoundingClientRect();
    d.style.left = Math.max(16, Math.min(r.left, innerWidth - c.width - 16)) + "px";
    d.style.top = (r.bottom + c.height + 12 > innerHeight ? r.top - c.height - 8 : r.bottom + 8) + "px";
    d.addEventListener("toggle", e => { if (e.newState === "closed") { d.remove(); removeEventListener("scroll", alMover); } });
    const y = scrollY, alMover = () => { if (Math.abs(scrollY - y) > 60 && d.isConnected) d.hidePopover(); };
    addEventListener("scroll", alMover, { passive: true });
  });
}

// Progreso, solo en este navegador
const bHecho = document.querySelector("[data-marcar-hecho]");
if (bHecho) {
  const slug = document.body.dataset.modulo;
  const pintar = () => { const si = hechos().has(slug); bHecho.setAttribute("aria-pressed", si); bHecho.textContent = si ? "✓ Módulo hecho" : "Marcar como hecho"; };
  bHecho.addEventListener("click", () => { const h = hechos(); h.has(slug) ? h.delete(slug) : h.add(slug); guardar("iadd-hechos", JSON.stringify([...h])); pintar(); });
  pintar();
}
