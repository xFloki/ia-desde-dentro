// La página de laboratorios: filtrar, buscar, y abrir cada uno en el sitio.
import { el } from "./web.js";
const $ = id => document.getElementById(id), quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const lista = $("labs"), fichas = [...lista.children], filtros = $("filtros"), temas = JSON.parse(filtros.dataset.temas);
const llano = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const textos = new Map(fichas.map(f => [f, llano(f.textContent + " " + f.dataset.tema + " " + f.dataset.busca)]));
let tema = "", abierto = null; const paneles = {};

// Filtros
const busca = el("input", { type: "search", autocomplete: "off", spellcheck: false }), cuantos = el("p", { className: "cuantos" });
cuantos.setAttribute("role", "status");
const botones = [["", fichas.length], ...Object.entries(temas)].map(([t, n]) => {
  const b = el("button", { type: "button", className: "boton" }, t || "Todos", el("span", { className: "n", textContent: n }));
  b.setAttribute("aria-pressed", t === ""); b.addEventListener("click", () => { tema = t; botones.forEach(x => x.setAttribute("aria-pressed", x === b)); conMovimiento(filtrar); }); return b;
});
const grupo = el("div", { className: "temas" }, ...botones); grupo.setAttribute("role", "group"); grupo.setAttribute("aria-label", "Tema");
const sorpresa = el("button", { type: "button", className: "boton boton-principal", textContent: "Abrir uno al azar" });
sorpresa.addEventListener("click", () => { const v = fichas.filter(f => !f.hidden && f !== abierto); if (v.length) abrir(v[Math.floor(Math.random() * v.length)]); });
filtros.append(el("label", { className: "control busca" }, "Buscar un laboratorio", busca), sorpresa, grupo, cuantos); filtros.hidden = false;
busca.addEventListener("input", filtrar);
function filtrar() {
  const q = llano(busca.value).split(/\s+/).filter(Boolean); let n = 0;
  for (const f of fichas) { f.hidden = !!tema && f.dataset.tema !== tema || !q.every(p => textos.get(f).includes(p)); n += !f.hidden; }
  if (abierto?.hidden) cerrar(false); else colocar();
  cuantos.textContent = n === fichas.length ? "" : n ? `${n} de ${fichas.length} laboratorios.` : "Ninguno con esas palabras. Prueba con otra, o quita el tema.";
}
// Las fichas viajan a su nuevo sitio en vez de saltar.
function conMovimiento(cambio) {
  const antes = new Map(fichas.map(f => [f, f.hidden ? null : f.getBoundingClientRect()])); cambio(); if (quieto()) return;
  for (const f of fichas) {
    if (f.hidden) continue; const a = antes.get(f), b = f.getBoundingClientRect(), o = { duration: 300, easing: "cubic-bezier(.2,.8,.3,1)" };
    if (b.top > innerHeight && (!a || a.top > innerHeight)) continue;
    if (!a) f.animate([{ opacity: 0, scale: .94 }, { opacity: 1, scale: 1 }], o); else if (a.left !== b.left || a.top !== b.top) f.animate([{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: "0 0" }], o);
  }
}

// Miniaturas: al pasar o enfocar, el dibujo se vuelve a hacer.
function dibujar(svg) {
  if (quieto() || svg.dataset.vivo) return; svg.dataset.vivo = "1";
  const piezas = [...svg.querySelectorAll("path,line,polyline,rect,circle,ellipse,text,polygon")], salto = Math.min(45, 420 / piezas.length);
  Promise.allSettled(piezas.map((p, i) => {
    const e = getComputedStyle(p), trazo = e.fill === "none" && p.getTotalLength, o = { delay: i * salto, fill: "backwards", easing: "cubic-bezier(.2,.8,.3,1)" };
    if (trazo && e.strokeDasharray === "none") { const l = p.getTotalLength(); return p.animate([{ strokeDasharray: `${l} ${l}`, strokeDashoffset: l }, { strokeDasharray: `${l} ${l}`, strokeDashoffset: 0 }], { ...o, duration: 520 }).finished; }
    p.style.transformBox = "fill-box"; p.style.transformOrigin = "center";
    return p.animate([{ opacity: 0, scale: trazo ? 1 : .3 }, { opacity: e.opacity, scale: 1 }], { ...o, duration: 260 }).finished;
  })).then(() => delete svg.dataset.vivo);
}
for (const f of fichas) {
  const a = f.querySelector("a"), svg = f.querySelector("svg");
  f.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") dibujar(svg); });
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) dibujar(svg); });
  a.setAttribute("aria-expanded", "false");
  a.addEventListener("click", e => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); f === abierto ? cerrar() : abrir(f); });
}

// Abrir en el sitio: el panel ocupa una fila entera, debajo de la fila de su ficha.
function panelDe(f) {
  const lab = f.dataset.labFicha; if (paneles[lab]) return paneles[lab];
  const a = f.querySelector("a"), nombre = f.querySelector("b").textContent, figura = el("figure", { className: "lamina" }, el("p", { textContent: "Cargando…" })), cierra = el("button", { type: "button", className: "boton", textContent: "Cerrar" });
  figura.dataset.lab = lab; cierra.addEventListener("click", () => cerrar());
  const p = el("li", { className: "panel-lab", tabIndex: -1 }, figura, el("div", { className: "fila" }, cierra, el("a", { href: a.href, textContent: f.dataset.tema === "Proyectos" ? "Ir al proyecto" : "Leer la explicación en su módulo" })));
  p.setAttribute("aria-label", nombre); p.addEventListener("keydown", e => { if (e.key === "Escape") cerrar(); });
  return paneles[lab] = p;
}
function colocar() {
  if (!abierto) return; const p = paneles[abierto.dataset.labFicha], conFoco = p.contains(document.activeElement) && document.activeElement;
  p.hidden = true; const vis = fichas.filter(f => !f.hidden), arriba = abierto.offsetTop, ultima = vis.filter(f => f.offsetTop === arriba).at(-1);
  p.hidden = false; if (ultima.nextElementSibling !== p) { ultima.after(p); if (conFoco) conFoco.focus({ preventScroll: true }); }
  p.style.setProperty("--punta", abierto.offsetLeft + abierto.offsetWidth / 2 - lista.offsetLeft + "px");
}
function abrir(f, mover = true) {
  if (abierto) cerrar(false); const lab = f.dataset.labFicha, nuevo = !paneles[lab], p = panelDe(f);
  if (f.hidden) { tema = ""; busca.value = ""; botones.forEach((b, i) => b.setAttribute("aria-pressed", !i)); filtrar(); }
  abierto = f; f.classList.add("abierta"); f.querySelector("a").setAttribute("aria-expanded", "true");
  if (nuevo) lista.append(p); colocar();
  if (nuevo) import(`../labs/${lab}.js`).catch(() => p.querySelector(".lamina").replaceChildren(el("p", { textContent: "No se ha podido cargar aquí. Ábrelo en su página." })));
  history.replaceState(null, "", "#" + lab);
  if (!mover) return;
  if (!quieto()) p.animate([{ opacity: 0, translate: "0 -18px" }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" });
  p.focus({ preventScroll: true }); p.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" });
}
function cerrar(volver = true) {
  const f = abierto; if (!f) return; abierto = null; paneles[f.dataset.labFicha].hidden = true; f.classList.remove("abierta");
  const a = f.querySelector("a"); a.setAttribute("aria-expanded", "false"); history.replaceState(null, "", location.pathname + location.search);
  if (volver) { a.focus({ preventScroll: true }); f.scrollIntoView({ block: "nearest", behavior: quieto() ? "auto" : "smooth" }); }
}
let ancho = 0; new ResizeObserver(([e]) => { if (e.contentRect.width !== ancho) { ancho = e.contentRect.width; colocar(); } }).observe(lista);
const pedido = fichas.find(f => "#" + f.dataset.labFicha === location.hash); if (pedido) { abrir(pedido, false); requestAnimationFrame(() => paneles[pedido.dataset.labFicha].scrollIntoView()); }
