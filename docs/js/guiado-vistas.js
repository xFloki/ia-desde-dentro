// Lo que se ve en el escenario de un proyecto guiado. Cada función recibe la descripción que manda Python y devuelve un nodo.
import { el } from "./web.js";

const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const desempaquetar = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const svg = (etiqueta, atributos = {}, ...hijos) => {
  const n = document.createElementNS("http://www.w3.org/2000/svg", etiqueta);
  for (const [k, v] of Object.entries(atributos)) n.setAttribute(k, v);
  n.append(...hijos); return n;
};

export const T = {
  repetir: "Repetir", pausa: "Pausa", seguir: "Seguir", momento: "Momento", de: (a, b) => `${a} de ${b}`,
  descargar: "Descargar esta imagen", archivo: "mi-foto.png", columna: n => `Echar en la columna ${n}`,
  foto: "La imagen", nube: "Los píxeles, colocados según su color", grafica: (y, x) => `${y} según ${x}`,
};

// ---------------------------------------------------------------- fotogramas
// pintar(i) dibuja el momento i. Si hay más de uno, se ven seguidos y luego se puede volver a cualquiera.
function pelicula(nodo, n, pintar, ritmo = 120, nota) {
  const pie = el("p", { className: "g-nota" }); if (nota) nodo.append(pie);
  const poner = i => { pintar(i); if (nota) pie.textContent = nota(i); };
  if (n < 2) { poner(0); return; }
  let i = 0, reloj = 0;
  const barra = el("input", { type: "range", min: 0, max: n - 1, value: 0 }), b = el("button", { type: "button", className: "boton" });
  barra.setAttribute("aria-label", T.momento);
  const ir = k => { i = k; barra.value = k; barra.setAttribute("aria-valuetext", T.de(k + 1, n)); poner(k); };
  const parar = () => { clearInterval(reloj); reloj = 0; b.textContent = i === n - 1 ? T.repetir : T.seguir; };
  const andar = () => { clearInterval(reloj); b.textContent = T.pausa; reloj = setInterval(() => { if (!nodo.isConnected) return clearInterval(reloj); ir(i + 1); if (i === n - 1) parar(); }, ritmo); };
  b.addEventListener("click", () => { if (reloj) return parar(); if (i === n - 1) ir(0); andar(); });
  barra.addEventListener("input", () => { parar(); ir(+barra.value); });
  if (n > 4) nodo.append(el("div", { className: "g-pelicula" }, b, barra));
  if (quieto()) { ir(n - 1); parar(); } else { ir(0); andar(); }
}

function lienzo(proporcion, etiqueta, clase, dibujar) {
  const c = el("canvas", { className: "g-lienzo " + clase }), g = c.getContext("2d");
  c.setAttribute("role", "img"); c.setAttribute("aria-label", etiqueta); c.style.aspectRatio = `1 / ${proporcion}`;
  let ancho = 0;
  const pintar = () => { if (!ancho) return; g.setTransform(c.width / ancho, 0, 0, c.width / ancho, 0, 0); g.clearRect(0, 0, ancho, ancho * proporcion); dibujar(g, ancho, ancho * proporcion); };
  new ResizeObserver(([e]) => { ancho = e.contentRect.width; const k = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(ancho * k); c.height = Math.round(ancho * proporcion * k); pintar(); }).observe(c);
  return { c, pintar };
}

// ---------------------------------------------------------------- tableros: la serpiente y el cuatro en raya
const NOCHE = { fondo: "#111936", casilla: "#1D2848", pared: "#34426B", cuerpo: "#B870C9", cabeza: "#E3B5EE", comida: "#FFCB1F", mal: "#FB626C", libre: "#31A985", una: "#FFCB1F", otra: "#4697F9", tinta: "#EEF2FC" };
const redondo = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

function casillaDeSerpiente(g, letra, x, y, t) {
  const hueco = t * .06, lado = t - 2 * hueco;
  g.fillStyle = letra === "#" ? NOCHE.pared : NOCHE.casilla; redondo(g, x + hueco, y + hueco, lado, lado, t * .16); g.fill();
  if (letra === "s" || letra === "C" || letra === "X") {
    g.fillStyle = letra === "s" ? NOCHE.cuerpo : letra === "C" ? NOCHE.cabeza : NOCHE.mal; redondo(g, x + hueco / 2, y + hueco / 2, t - hueco, t - hueco, t * .28); g.fill();
    if (letra === "C") { g.fillStyle = NOCHE.fondo; for (const d of [.34, .66]) { g.beginPath(); g.arc(x + t * d, y + t * .42, t * .08, 0, 7); g.fill(); } }
    if (letra === "X") { g.strokeStyle = NOCHE.fondo; g.lineWidth = t * .1; g.beginPath(); g.moveTo(x + t * .32, y + t * .32); g.lineTo(x + t * .68, y + t * .68); g.moveTo(x + t * .68, y + t * .32); g.lineTo(x + t * .32, y + t * .68); g.stroke(); }
  } else if (letra === "m") { g.fillStyle = NOCHE.comida; g.beginPath(); g.arc(x + t / 2, y + t / 2, t * .3, 0, 7); g.fill(); }
  else if (letra === "!" || letra === "o") { // lo que está mirando: aspa si hay peligro, círculo si no
    g.strokeStyle = letra === "!" ? NOCHE.mal : NOCHE.libre; g.lineWidth = t * .1; redondo(g, x + t * .12, y + t * .12, t * .76, t * .76, t * .16); g.stroke(); g.beginPath();
    if (letra === "!") { g.moveTo(x + t * .36, y + t * .36); g.lineTo(x + t * .64, y + t * .64); g.moveTo(x + t * .64, y + t * .36); g.lineTo(x + t * .36, y + t * .64); } else g.arc(x + t / 2, y + t / 2, t * .13, 0, 7);
    g.stroke();
  }
}
function casillaDeRaya(g, letra, x, y, t) {
  const quien = "1A".includes(letra) ? 1 : "2B".includes(letra) ? 2 : 0;
  g.fillStyle = quien ? (quien === 1 ? NOCHE.una : NOCHE.otra) : NOCHE.casilla; g.beginPath(); g.arc(x + t / 2, y + t / 2, t * .42, 0, 7); g.fill();
  if (quien === 2) { g.strokeStyle = NOCHE.fondo; g.lineWidth = t * .06; g.beginPath(); g.arc(x + t / 2, y + t / 2, t * .22, 0, 7); g.stroke(); } // no solo el color distingue las fichas
  if ("AB".includes(letra)) { g.strokeStyle = NOCHE.tinta; g.lineWidth = t * .09; g.beginPath(); g.arc(x + t / 2, y + t / 2, t * .42, 0, 7); g.stroke(); }
}
function tablero(v, avisar) {
  const nodo = el("div", { className: "g-tablero" }), pintarCasilla = v.forma === "disco" ? casillaDeRaya : casillaDeSerpiente; let letras = v.fotogramas[0];
  const { c, pintar } = lienzo(v.filas / v.columnas, v.etiqueta, v.forma === "disco" ? "g-raya" : "", (g, ancho) => {
    const t = ancho / v.columnas; for (let i = 0; i < letras.length; i++) pintarCasilla(g, letras[i], i % v.columnas * t, Math.floor(i / v.columnas) * t, t);
  });
  const marco = el("div", { className: "g-marco" }, c); nodo.append(marco);
  if (v.pulsable) {
    const columnas = el("div", { className: "g-columnas" });
    for (let k = 0; k < v.columnas; k++) { const b = el("button", { type: "button", onclick: () => avisar({ columna: k }) }); b.setAttribute("aria-label", T.columna(k + 1)); b.style.setProperty("--n", `"${k + 1}"`); columnas.append(b); }
    marco.append(columnas);
  }
  pelicula(nodo, v.fotogramas.length, i => { letras = v.fotogramas[i]; pintar(); }, v.ritmo, v.notas && (i => v.notas[i]));
  return nodo;
}

// ---------------------------------------------------------------- fotos y colores
function foto(v) {
  const c = el("canvas", { className: "g-foto" + (v.pequena ? " pequena" : ""), width: v.ancho, height: v.alto }), g = c.getContext("2d"), nodo = el("div", {}, c);
  c.setAttribute("role", "img"); c.setAttribute("aria-label", T.foto);
  const fotos = v.fotogramas.map(desempaquetar);
  pelicula(nodo, fotos.length, i => {
    const d = g.createImageData(v.ancho, v.alto); for (let p = 0, q = 0; q < d.data.length; q += 4) { d.data[q] = fotos[i][p++]; d.data[q + 1] = fotos[i][p++]; d.data[q + 2] = fotos[i][p++]; d.data[q + 3] = 255; }
    g.putImageData(d, 0, 0);
  }, v.ritmo);
  if (v.descargar) nodo.append(el("button", { type: "button", className: "boton g-descargar", textContent: T.descargar, onclick: () => {
    const k = Math.max(1, Math.round(960 / v.ancho)), grande = el("canvas", { width: v.ancho * k, height: v.alto * k }), h = grande.getContext("2d"); h.imageSmoothingEnabled = false; h.drawImage(c, 0, 0, grande.width, grande.height);
    grande.toBlob(b => { const a = el("a", { href: URL.createObjectURL(b), download: T.archivo }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  } }));
  return nodo;
}
const colores = v => el("ul", { className: "g-colores" }, ...v.lista.map(([hex, parte]) => {
  const li = el("li", {}, el("i"), el("code", { textContent: hex }), el("span", { textContent: `${Math.round(parte * 100)}\u00a0%` })); li.firstChild.style.background = hex; li.style.flexGrow = Math.max(.05, parte); return li;
}));
function nube(v) {
  const s = svg("svg", { viewBox: "-24 -8 290 284", class: "g-nube", role: "img", "aria-label": T.nube });
  s.append(svg("path", { d: "M0 0V256H256", class: "eje" }));
  for (const [x, y, hex] of v.puntos) s.append(svg("circle", { cx: x, cy: 256 - y, r: 2.6, fill: hex }));
  for (const [x, y, hex] of v.centros) s.append(svg("circle", { cx: x, cy: 256 - y, r: 9, fill: hex, class: "centro" }));
  const a = svg("text", { x: 256, y: 272, "text-anchor": "end" }), b = svg("text", { transform: "translate(-8 0) rotate(-90)", "text-anchor": "end" }); a.textContent = v.x + " →"; b.textContent = v.y + " →"; s.append(a, b);
  return s;
}

// ---------------------------------------------------------------- números
const rotulo = t => t ? [el("p", { className: "g-titulo", textContent: t })] : [];
function barras(v) {
  const tope = v.signo ? 1 : Math.max(1e-9, ...v.filas.map(f => f[1]));
  return el("div", {}, ...rotulo(v.titulo), el("ul", { className: `g-barras${v.signo ? " signo" : ""}${v.finas ? " finas" : ""}` }, ...v.filas.map(([nombre, valor, texto], i) => {
    const barra = el("i"), parte = Math.abs(valor) / tope * 100; barra.style.width = (v.signo ? parte / 2 : parte) + "%"; if (v.signo) barra.style.left = valor < 0 ? 50 - parte / 2 + "%" : "50%"; if (valor < 0) barra.className = "menos";
    return el("li", { className: i === v.elegida ? "elegida" : "" }, el("span", { className: "nombre", textContent: nombre }), el("span", { className: "carril" }, barra), el("span", { className: "valor", textContent: texto }));
  })));
}
function curva(v) {
  const W = 400, H = 150, valores = v.series.flatMap(s => s.valores), alto = Math.max(1e-9, ...valores), n = v.series[0].valores.length;
  const X = i => v.equis ? v.equis[i] * W : n < 2 ? 0 : i / (n - 1) * W, Y = y => H - y / alto * (H - 8);
  const s = svg("svg", { viewBox: "-4 -4 408 184", class: "g-curva", role: "img", "aria-label": T.grafica(v.y, v.x) });
  s.append(svg("path", { d: `M0 0V${H}H${W}`, class: "eje" }));
  for (const serie of v.series) s.append(svg("path", { d: "M" + serie.valores.map((y, i) => `${X(i).toFixed(1)} ${Y(y).toFixed(1)}`).join("L"), class: "linea" }));
  const punto = v.punto ? [v.punto[0] * W, Y(Math.min(alto, v.punto[1]))] : [X(n - 1), Y(v.series[0].valores.at(-1))]; s.append(svg("circle", { cx: punto[0], cy: punto[1], r: 6, class: "punto" }));
  const x = svg("text", { x: W, y: H + 24, "text-anchor": "end" }), y = svg("text", { x: 6, y: 12 }); x.textContent = v.x + " →"; y.textContent = v.punto ? "" : alto.toFixed(1).replace(".", ","); s.append(x, y);
  return el("div", {}, ...rotulo(v.y), s);
}
function mapas(v) {
  const nodo = el("div", { className: "g-mapas" }); nodo.style.setProperty("--c", v.lista.length > 10 ? 8 : 5);
  for (const [nombre, w] of v.lista) {
    const c = el("canvas", { width: v.lado, height: v.lado }), g = c.getContext("2d");
    w.forEach((x, i) => { g.fillStyle = x > 0 ? `rgb(92 199 149/${Math.min(1, x * 1.4)})` : `rgb(251 98 108/${Math.min(1, -x * 1.4)})`; g.fillRect(i % v.lado, Math.floor(i / v.lado), 1, 1); });
    c.setAttribute("aria-hidden", "true"); nodo.append(el("figure", {}, c, ...(nombre ? [el("figcaption", { textContent: nombre })] : [])));
  }
  return el("div", {}, ...rotulo(v.titulo), nodo);
}
function numeros(v) {
  const t = el("div", { className: "g-numeros" }); t.style.setProperty("--c", v.filas[0].length);
  v.filas.forEach((f, i) => f.forEach((x, j) => { const s = el("span", { textContent: x }), o = v.valores[i][j]; s.style.background = `rgb(255 203 31/${o * .85})`; if (o > .6) s.className = "claro"; t.append(s); }));
  return el("div", {}, ...rotulo(v.titulo), t);
}
export const VISTAS = { tablero, foto, colores, nube, barras, curva, mapas, numeros };

// ---------------------------------------------------------------- un sitio donde dibujar una cifra
// Avisa con 64 números de 0 a 16, hechos igual que los datos: la cifra llena un cuadro de 32 x 32 y se cuenta la tinta de cada bloque de 4 x 4.
export function pizarra(nombre, borrar, alCambiar) {
  const LADO = 280, c = el("canvas", { className: "g-pizarra", width: LADO, height: LADO, tabIndex: 0 }), g = c.getContext("2d"); let trazos = [], actual = null;
  c.setAttribute("role", "img"); c.setAttribute("aria-label", nombre);
  const punto = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LADO, (e.clientY - r.top) / r.height * LADO]; };
  const trazar = (g, t) => { g.beginPath(); g.moveTo(...t[0]); for (const p of t) g.lineTo(...p); g.stroke(); };
  const pintar = () => { g.clearRect(0, 0, LADO, LADO); g.strokeStyle = "#FFCB1F"; g.lineWidth = 22; g.lineCap = g.lineJoin = "round"; for (const t of trazos) trazar(g, t); };
  function medir() {
    const p = trazos.flat(); if (!p.length) return null;
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), ancho = Math.max(...xs) - x0, alto = Math.max(...ys) - y0, k = 27 / Math.max(ancho, alto, 40);
    const m = el("canvas", { width: 32, height: 32 }), h = m.getContext("2d"); h.lineWidth = 4.5; h.lineCap = h.lineJoin = "round";
    for (const t of trazos) trazar(h, t.map(([x, y]) => [16 + (x - x0 - ancho / 2) * k, 16 + (y - y0 - alto / 2) * k]));
    const d = h.getImageData(0, 0, 32, 32).data, salida = Array(64).fill(0);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (d[(y * 32 + x) * 4 + 3] > 127) salida[(y >> 2) * 8 + (x >> 2)]++;
    return salida;
  }
  c.addEventListener("pointerdown", e => { e.preventDefault(); c.setPointerCapture(e.pointerId); actual = [punto(e)]; trazos.push(actual); pintar(); });
  c.addEventListener("pointermove", e => { if (!actual) return; actual.push(punto(e)); pintar(); });
  for (const fin of ["pointerup", "pointercancel"]) c.addEventListener(fin, () => { if (!actual) return; actual = null; alCambiar(medir()); });
  const b = el("button", { type: "button", className: "boton", textContent: borrar, onclick: () => { trazos = []; pintar(); alCambiar(null); } });
  return el("div", { className: "g-dibujo" }, c, el("div", {}, el("p", { className: "g-titulo", textContent: nombre }), b));
}
