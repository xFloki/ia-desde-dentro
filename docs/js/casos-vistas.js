// Lo que se ve en un caso: gráficas, tablas, conversaciones y trozos de texto. La descripción la manda Python (casos/comun.py).
import { el } from "./web.js";
import { VISTAS as GUIADO } from "./guiado-vistas.js";

const T = { grafica: (t, x, nombres) => `${t}, según ${x}. Líneas: ${nombres}.`, nube: (t, x, y) => `${t}. De izquierda a derecha, ${x}; de abajo arriba, ${y}.`, imagen: "imagen" };
const svg = (etiqueta, atributos = {}, ...hijos) => {
  const n = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
  for (const [k, v] of Object.entries(atributos)) n.setAttribute(k, v);
  n.append(...hijos); return n;
};
const es = document.documentElement.lang === "es", cifra = n => (Math.abs(n) >= 100 || Number.isInteger(n) ? Math.round(n) : +n.toPrecision(2)).toLocaleString(es ? "es" : "en", { useGrouping: false });
const rotulo = t => t ? [el("p", { className: "g-titulo", textContent: t })] : [];
const W = 420, H = 210, IZQ = 44, ABAJO = 30; // el dibujo; los márgenes son para las cifras de los ejes

// Marcas redondas: 1, 2 o 5 por una potencia de diez.
function marcas(a, b, cuantas = 4) {
  const bruto = (b - a) / cuantas, pot = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 5, 10].map(k => k * pot).find(p => p >= bruto - 1e-12);
  const lista = []; for (let v = Math.ceil(a / paso - 1e-9) * paso; v <= b + paso * 1e-6; v += paso) lista.push(+v.toFixed(10)); return lista;
}
function ejes(x0, x1, y0, y1, etiqueta, nombreX, nombreY) {
  const X = v => IZQ + (v - x0) / (x1 - x0 || 1) * (W - IZQ - 8), Y = v => H - ABAJO - (v - y0) / (y1 - y0 || 1) * (H - ABAJO - 12);
  const s = svg("svg", { viewBox: `0 0 ${W} ${H + 14}`, class: "v-ejes", role: "img", "aria-label": etiqueta });
  const letra = (t, a) => { const n = svg("text", a); n.textContent = t; s.append(n); };
  for (const v of marcas(y0, y1)) { s.append(svg("path", { d: `M${IZQ} ${Y(v)}H${W - 8}`, class: "guia" })); letra(cifra(v), { x: IZQ - 6, y: Y(v) + 4, "text-anchor": "end" }); }
  for (const v of marcas(x0, x1, 5)) letra(cifra(v), { x: X(v), y: H - ABAJO + 17, "text-anchor": "middle" });
  letra(nombreX, { x: W - 8, y: H + 8, "text-anchor": "end", class: "nombre" });
  return { s, X, Y };
}
const leyenda = nombres => el("ul", { className: "v-leyenda" }, ...nombres.map((n, i) => { const li = el("li", { textContent: n }); li.dataset.serie = i + 1; return li; }));

function curvas(v) {
  const vs = v.series.flatMap(s => s.valores).filter(y => y !== null), n = v.series[0].valores.length, eq = v.equis ?? Array.from({ length: n }, (_, i) => i);
  const alto = v.tope ?? Math.max(...vs), bajo = Math.min(v.base ?? 0, ...vs);
  const { s, X, Y } = ejes(eq[0], eq[n - 1], bajo, alto, T.grafica(v.titulo, v.x, v.series.map(x => x.nombre).join(", ")), v.x);
  v.series.forEach((serie, k) => {
    let d = "", suelto = true; serie.valores.forEach((y, i) => { if (y === null) { suelto = true; return; } d += `${suelto ? "M" : "L"}${X(eq[i]).toFixed(1)} ${Y(Math.min(alto, Math.max(bajo, y))).toFixed(1)}`; suelto = false; });
    const l = svg("path", { d, class: "serie" }); l.dataset.serie = k + 1; s.append(l);
  });
  return el("figure", { className: "v-figura" }, ...rotulo(v.titulo), ...(v.series.length > 1 ? [leyenda(v.series.map(x => x.nombre))] : []), s);
}
function puntos(v) {
  const todos = [...v.grupos.flatMap(g => g.puntos), ...(v.linea ?? [])], xs = todos.map(p => p[0]), ys = todos.map(p => p[1]);
  const { s, X, Y } = ejes(Math.min(...xs), Math.max(...xs), Math.min(0, ...ys), Math.max(...ys), T.nube(v.titulo, v.x, v.y), v.x);
  if (v.linea) s.append(svg("path", { d: "M" + v.linea.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("L"), class: "modelo" }));
  v.grupos.forEach((g, k) => g.puntos.forEach(([x, y]) => { // la forma, y no solo el color, distingue los grupos
    const a = X(x).toFixed(1), b = Y(y).toFixed(1), m = k === 1 ? svg("path", { d: `M${a - 4} ${b - 4}l8 8m0-8l-8 8`, class: "aspa" }) : k === 2 ? svg("rect", { x: a - 4, y: b - 4, width: 8, height: 8, class: "punto" }) : svg("circle", { cx: a, cy: b, r: 4, class: "punto" });
    m.dataset.serie = k + 1; s.append(m);
  }));
  return el("figure", { className: "v-figura" }, ...rotulo(v.titulo), ...(v.grupos.length > 1 ? [leyenda(v.grupos.map(g => g.nombre))] : []), s);
}
function tabla(v) {
  const numero = v.columnas.map((_, j) => v.filas.every(f => /^[-−+]?[\d.,]+\s*[%€]?$/.test(f[j])));
  const t = el("table", {}, el("thead", {}, el("tr", {}, ...v.columnas.map((c, j) => { const th = el("th", { textContent: c, className: numero[j] ? "num" : "" }); th.scope = "col"; return th; }))),
    el("tbody", {}, ...v.filas.map((f, i) => el("tr", { className: v.marcadas.includes(i) ? "marcada" : "" }, ...f.map((x, j) => el("td", { className: numero[j] ? "num" : "" }, ...marcado(x)))))));
  const caja = el("div", { className: "tabla", tabIndex: 0 }, t); caja.setAttribute("role", "group"); caja.setAttribute("aria-label", v.titulo || v.columnas.join(", "));
  return el("div", {}, ...rotulo(v.titulo), caja);
}
const marcado = t => String(t).split(/\[\[(.+?)\]\]/).map((x, i) => i % 2 ? el("mark", { textContent: x }) : x);
const texto = v => el("div", {}, ...rotulo(v.titulo), el("ol", { className: "v-trozos" }, ...v.trozos.map(([n, t]) => el("li", {}, ...(n ? [el("span", { className: "v-n", textContent: n })] : []), el("span", {}, ...marcado(t))))));
const charla = v => el("div", {}, ...rotulo(v.titulo), el("ol", { className: "v-charla" }, ...v.mensajes.map(([quien, t, clase]) => el("li", { className: clase }, el("b", { textContent: quien }), el("span", {}, ...marcado(t))))));
function rejilla(v) {
  const caja = el("div", { className: "v-rejilla" }); caja.style.setProperty("--c", Math.min(v.dibujos.length, 4));
  for (const d of v.dibujos) {
    const c = el("canvas", { width: d.ancho, height: d.alto }), g = c.getContext("2d"), datos = g.createImageData(d.ancho, d.alto), bytes = atob(d.pixeles);
    for (let i = 0; i < bytes.length; i++) datos.data.set([bytes.charCodeAt(i), bytes.charCodeAt(i), bytes.charCodeAt(i), 255], i * 4);
    g.putImageData(datos, 0, 0); c.setAttribute("role", "img"); c.setAttribute("aria-label", d.nombre || T.imagen); caja.append(el("figure", {}, c, ...(d.nombre ? [el("figcaption", {}, ...marcado(d.nombre))] : [])));
  }
  return el("div", {}, ...rotulo(v.titulo), caja, ...(v.pie ? [el("p", { className: "v-pie", textContent: v.pie })] : []));
}
const VISTAS = { ...GUIADO, curvas, puntos, tabla, texto, charla, rejilla };
export const dibujar = r => [...r.vistas.map(v => VISTAS[v.tipo](v, () => {}))];
