// Una web pequeña que dibujas tú: cada página crece según lo que la visitaría alguien que pincha enlaces al azar.
// Toca el fondo para añadir una página; arrastra de una a otra para enlazarlas (o quitar el enlace); toca un enlace para borrarlo.
import { lamina, boton, rango, lienzo, el, pct, miles, motor, quieto, disco, segmentos, lista } from "./base.js";
import { pagerank, entrantes, SALTO } from "../js/pagerank.js";
const L = lamina("pagerank", "¿Cuál es la página más importante?");
const EJEMPLO = {
  paginas: [["Inicio", .5, .13], ["Blog", .18, .34], ["Receta", .2, .7], ["Tienda", .5, .48], ["Ofertas", .82, .7], ["Sobre mí", .8, .28], ["Contacto", .58, .8]],
  enlaces: [["Inicio", "Blog"], ["Inicio", "Tienda"], ["Inicio", "Sobre mí"], ["Blog", "Receta"], ["Blog", "Inicio"], ["Receta", "Tienda"], ["Tienda", "Ofertas"], ["Tienda", "Inicio"], ["Ofertas", "Tienda"], ["Sobre mí", "Contacto"]],
};
let paginas, grafo, salto = SALTO, fiar = false, elegida = null, res, visitas = new Map(), clics = 0, surfistas = [];
let arrastre = null; // { desde, x, y, movido }

function cargar(e) {
  paginas = e.paginas.map(([nombre, x, y]) => ({ nombre, x, y, falsa: false }));
  grafo = new Map(paginas.map(p => [p.nombre, new Set()]));
  for (const [a, b] of e.enlaces) grafo.get(a).add(b);
  elegida = null; calcular();
}
const nombres = () => paginas.map(p => p.nombre);
const falsas = () => paginas.filter(p => p.falsa);
function calcular() {
  const reales = paginas.filter(p => !p.falsa).map(p => p.nombre);
  res = pagerank(nombres(), grafo, salto, fiar ? reales : null);
  rellenar();
  visitas = new Map(nombres().map(n => [n, 0])); clics = 0; surfistas = [];
  if (typeof contador !== "undefined") contador.textContent = "";
  V.pintar(); explicar();
}

function explicar() {
  const p = res.p, e = entrantes(nombres(), grafo), reales = paginas.filter(x => !x.falsa).map(x => x.nombre);
  const [top] = [...reales].sort((a, b) => p.get(b) - p.get(a)), [masEnlaces] = [...reales].sort((a, b) => e.get(b) - e.get(a) || p.get(b) - p.get(a));
  if (elegida && grafo.has(elegida)) {
    const vienen = nombres().filter(n => grafo.get(n).has(elegida));
    return L.leer(`${elegida}: ${pct(p.get(elegida), 1)} de las visitas. ${vienen.length ? `Le enlazan ${enumerar(vienen)}` : "Nadie le enlaza: solo le llegan los saltos al azar"}${grafo.get(elegida).size ? `, y reparte lo suyo entre ${grafo.get(elegida).size === 1 ? "su único enlace" : `sus ${grafo.get(elegida).size} enlaces`}.` : ". No enlaza a nadie: quien llega aquí, salta a una página cualquiera."}`);
  }
  const granja = falsas().length;
  let t = `La más visitada es ${top}, con el ${pct(p.get(top), 1)}. ${res.vueltas < 1000 ? `Hacen falta ${res.vueltas} vueltas de repartir para que los números dejen de moverse.` : "Tras 1.000 vueltas los números siguen moviéndose: hay páginas que se pasan las visitas de una a otra sin parar. Para eso están los saltos al azar: súbelos un poco."}`;
  if (masEnlaces !== top) t += ` ${masEnlaces} recibe más enlaces (${e.get(masEnlaces)} frente a ${e.get(top)}), pero a ${top} le enlazan páginas que a su vez reciben muchas visitas.`;
  if (granja) {
    const victima = [...grafo.get(falsas()[0].nombre)][0], puesto = [...reales].sort((a, b) => p.get(b) - p.get(a)).indexOf(victima) + 1;
    t += ` Con ${granja} páginas falsas, ${victima} recibe ${e.get(victima)} enlaces y queda en el puesto ${puesto} de ${reales.length}.${fiar ? " Como los saltos solo caen en páginas de fiar, a las falsas no les llega nada que repartir." : " Pulsa «Saltar solo a páginas de fiar» y mira qué pasa."}`;
  }
  L.leer(t);
}
const enumerar = xs => xs.length === 1 ? xs[0] : `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}`;

// --- dibujo ---------------------------------------------------------------
const V = lienzo(L.vista, { proporcion: innerWidth < 640 ? 1.15 : .62, maximo: 900, etiqueta: "Una web de páginas unidas por flechas; cada página es más grande cuanto más la visitaría alguien que pincha al azar" }, dibujar);
const radio = (n, W, H = W * V.c.height / V.c.width) => { const max = Math.max(...res.p.values()); return Math.min(W, H) * (.022 + .06 * Math.sqrt(res.p.get(n) / max)); };
const sitio = (p, W, H) => [p.x * W, p.y * H];
function dibujar(g, W, H, T) {
  if (!res) return;
  const r = new Map(paginas.map(p => [p.nombre, radio(p.nombre, W)])), xy = new Map(paginas.map(p => [p.nombre, sitio(p, W, H)]));
  // Enlaces: flechas de borde a borde.
  g.lineWidth = 2;
  for (const [a, sale] of grafo) for (const b of sale) {
    const [x1, y1] = xy.get(a), [x2, y2] = xy.get(b), d = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    const doble = grafo.get(b).has(a), o = doble ? 5 : 0, sx = -uy * o, sy = ux * o;
    const ax = x1 + ux * r.get(a) + sx, ay = y1 + uy * r.get(a) + sy, bx = x2 - ux * (r.get(b) + 3) + sx, by = y2 - uy * (r.get(b) + 3) + sy;
    const falsa = paginas.find(p => p.nombre === a)?.falsa;
    g.strokeStyle = g.fillStyle = falsa ? T.d2 : T.fuerte;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - ux * 10 - uy * 5, by - uy * 10 + ux * 5); g.lineTo(bx - ux * 10 + uy * 5, by - uy * 10 - ux * 5); g.closePath(); g.fill();
  }
  if (arrastre?.movido) { const [x, y] = xy.get(arrastre.desde); g.strokeStyle = T.marcador; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x, y); g.lineTo(arrastre.x * W, arrastre.y * H); g.stroke(); g.setLineDash([]); }
  // Páginas: un círculo por página, más grande cuanto más visitada.
  const top = [...res.p].filter(([n]) => !paginas.find(p => p.nombre === n).falsa).sort((a, b) => b[1] - a[1])[0]?.[0];
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const p of paginas) {
    const [x, y] = xy.get(p.nombre), rr = r.get(p.nombre);
    disco(g, x, y, rr, p.nombre === top ? T.marcador : p.falsa ? T.d2 : T.panel, p.nombre === elegida ? T.tinta : T.fuerte);
    if (p.nombre === elegida) { g.lineWidth = 4; g.strokeStyle = T.tinta; g.beginPath(); g.arc(x, y, rr + 3, 0, 7); g.stroke(); g.lineWidth = 2; }
  }
  // Surfistas: puntos que van de página en página.
  for (const s of surfistas) {
    const [x1, y1] = xy.get(s.de), [x2, y2] = xy.get(s.a), t = s.salta ? 1 : s.t;
    disco(g, x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 4, s.salta ? T.d3 : T.tinta);
  }
  // Los nombres, encima de todo lo demás.
  for (const p of paginas) {
    if (p.falsa) continue;
    const [x, y] = xy.get(p.nombre), rr = r.get(p.nombre);
    g.fillStyle = T.tinta; g.font = "600 14px Gabarito, sans-serif";
    const dentro = t => { const w = g.measureText(t).width / 2 + 2; return Math.max(w, Math.min(W - w, x)); };
    // Un borde del color del fondo separa el texto de las flechas que le pasan por detrás.
    const rotulo = (t, y) => { g.lineWidth = 5; g.lineJoin = "round"; g.strokeStyle = T.panel; g.strokeText(t, dentro(t), y); g.lineWidth = 2; g.fillText(t, dentro(t), y); };
    rotulo(p.nombre, y + rr + 12);
    g.font = "500 12px Gabarito, sans-serif"; g.fillStyle = T.suave;
    const cifra = clics > 200 ? `${pct(res.p.get(p.nombre))} · surfistas ${pct(visitas.get(p.nombre) / clics)}` : pct(res.p.get(p.nombre));
    rotulo(cifra, y + rr + 28);
  }
}

// --- tocar y arrastrar -------------------------------------------------------
function bajo([x, y]) {
  const W = V.c.getBoundingClientRect().width, H = W * (V.c.height / V.c.width);
  return paginas.find(p => Math.hypot((p.x - x) * W, (p.y - y) * H) < radio(p.nombre, W) + 8)?.nombre ?? null;
}
function enlaceBajo([x, y]) {
  const W = V.c.getBoundingClientRect().width, H = W * (V.c.height / V.c.width);
  for (const [a, sale] of grafo) for (const b of sale) {
    const A = paginas.find(p => p.nombre === a), B = paginas.find(p => p.nombre === b);
    const ax = A.x * W, ay = A.y * H, bx = B.x * W, by = B.y * H, px = x * W, py = y * H, l = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const t = Math.max(.15, Math.min(.85, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / l));
    if (Math.hypot(px - ax - t * (bx - ax), py - ay - t * (by - ay)) < 9) return [a, b];
  }
  return null;
}
// Con el dedo, solo se queda el gesto si empieza en una página: desde el fondo, la pantalla se desplaza como siempre.
V.c.addEventListener("touchstart", e => { if (e.touches.length === 1 && bajo(V.punto(e.touches[0]))) e.preventDefault(); }, { passive: false });
V.c.addEventListener("pointerdown", e => {
  const pt = V.punto(e), n = bajo(pt);
  if (!n) return;
  e.preventDefault(); V.c.setPointerCapture(e.pointerId);
  arrastre = { desde: n, x: pt[0], y: pt[1], movido: false };
});
V.c.addEventListener("pointermove", e => { if (!arrastre) return; const [x, y] = V.punto(e); arrastre.movido ||= Math.hypot(x - arrastre.x, y - arrastre.y) > .03; arrastre.x = x; arrastre.y = y; V.pintar(); });
V.c.addEventListener("pointerup", e => {
  const pt = V.punto(e);
  if (arrastre) {
    const { desde, movido } = arrastre, hasta = bajo(pt); arrastre = null;
    if (!movido) { elegida = elegida === desde ? null : desde; quitar.disabled = !elegida; V.pintar(); return explicar(); }
    if (hasta && hasta !== desde) { const s = grafo.get(desde); s.has(hasta) ? s.delete(hasta) : s.add(hasta); }
    return calcular();
  }
  const enl = enlaceBajo(pt);
  if (enl) { grafo.get(enl[0]).delete(enl[1]); return calcular(); }
  if (paginas.length >= 16) return L.leer("Con dieciséis páginas ya no caben más. Quita alguna antes.");
  let k = paginas.length + 1; while (grafo.has(`Página ${k}`)) k++;
  const nombre = `Página ${k}`;
  paginas.push({ nombre, x: Math.max(.06, Math.min(.94, pt[0])), y: Math.max(.08, Math.min(.86, pt[1])), falsa: false }); grafo.set(nombre, new Set());
  elegida = nombre; quitar.disabled = false; calcular();
  L.leer(`${nombre} es nueva y nadie le enlaza: solo le llegan los saltos al azar. Arrastra desde otra página hasta ella para enlazarla.`);
});
V.c.addEventListener("pointercancel", () => { arrastre = null; V.pintar(); });

// --- surfistas -----------------------------------------------------------------
function nuevoSurfista() { const ns = nombres(), de = ns[Math.floor(Math.random() * ns.length)]; return siguiente({ de, a: de, t: 1 }); }
function siguiente(s) {
  const aqui = s.a; visitas.set(aqui, visitas.get(aqui) + 1); clics++;
  const sale = [...grafo.get(aqui)], reales = paginas.filter(p => !p.falsa).map(p => p.nombre), todas = fiar ? reales : nombres();
  const salta = Math.random() < salto || !sale.length;
  return { de: aqui, a: salta ? todas[Math.floor(Math.random() * todas.length)] : sale[Math.floor(Math.random() * sale.length)], t: 0, salta };
}
const contador = el("p", { className: "ayuda-lab" });
L.vista.append(contador);
const suelta = boton("Soltar surfistas", () => {}, true);
motor(suelta, ["Soltar surfistas", "Parar a los surfistas"], () => {
  if (!surfistas.length) surfistas = Array.from({ length: 40 }, nuevoSurfista);
  const v = quieto() ? 1 : .06;
  surfistas = surfistas.map(s => { s.t += s.salta ? .25 : v; return s.t >= 1 ? siguiente(s) : s; });
  V.pintar();
  const cuenta = `Los surfistas llevan ${miles(clics)} clics. Cuantos más dan, más se parece lo que cuentan (el segundo número de cada página) a lo que sale del cálculo. Los puntos de color son saltos a una página cualquiera.`;
  if (clics > 200 && contador.textContent !== cuenta) contador.textContent = cuenta;
});

// --- mandos --------------------------------------------------------------------
const quitar = boton("Quitar la página elegida", () => {
  if (!elegida) return;
  paginas = paginas.filter(p => p.nombre !== elegida); grafo.delete(elegida); for (const s of grafo.values()) s.delete(elegida);
  elegida = null; quitar.disabled = true; calcular();
});
quitar.disabled = true;
const granja = boton("Hacer trampa: granja de enlaces", () => {
  elegida = null; quitar.disabled = true;
  if (falsas().length) { for (const p of falsas()) grafo.delete(p.nombre); paginas = paginas.filter(p => !p.falsa); granja.textContent = "Hacer trampa: granja de enlaces"; return calcular(); }
  const reales = paginas.map(p => p.nombre), victima = [...reales].sort((a, b) => res.p.get(a) - res.p.get(b))[0];
  // Las falsas, en abanico alrededor de su víctima, hacia fuera del dibujo.
  const v = paginas.find(p => p.nombre === victima), base = Math.atan2(v.y - .5, v.x - .5);
  for (let i = 0; i < 8; i++) {
    const a = base + (i - 3.5) * .32, nombre = `falsa ${i + 1}`;
    paginas.push({ nombre, x: Math.max(.03, Math.min(.97, v.x + Math.cos(a) * .17)), y: Math.max(.04, Math.min(.92, v.y + Math.sin(a) * .2)), falsa: true }); grafo.set(nombre, new Set([victima]));
  }
  granja.textContent = "Quitar la granja"; calcular();
});
const modo = segmentos("Al saltar, cae en", [["todas", "Cualquier página"], ["fiar", "Saltar solo a páginas de fiar"]], "todas", v => { fiar = v === "fiar"; elegida = null; quitar.disabled = true; calcular(); });
const s = rango("De cada 100 clics, saltos a una página cualquiera", { min: 0, max: 60, valor: 15, formato: x => `${x}` }, v => { salto = v / 100; elegida = null; quitar.disabled = true; calcular(); });
// Con teclado: elegir dos páginas y enlazarlas (o quitar el enlace).
const desde = lista("Desde", []), hasta = lista("Hasta", []);
function rellenar() {
  for (const l of [desde, hasta]) { const antes = l.valor; l.entrada.replaceChildren(...paginas.filter(p => !p.falsa).map(p => el("option", { value: p.nombre, textContent: p.nombre }))); if (grafo.has(antes)) l.valor = antes; }
  if (desde.valor === hasta.valor && hasta.entrada.options.length > 1) hasta.entrada.selectedIndex = (desde.entrada.selectedIndex + 1) % hasta.entrada.options.length;
}
const enlazar = boton("Enlazar o desenlazar", () => {
  const a = desde.valor, b = hasta.valor;
  if (!a || !b || a === b) return L.leer("Elige dos páginas distintas.");
  const s = grafo.get(a), habia = s.has(b); habia ? s.delete(b) : s.add(b); calcular();
  L.leer(`${habia ? "Quitado" : "Añadido"} el enlace de ${a} a ${b}. Ahora ${b} tiene el ${pct(res.p.get(b), 1)} de las visitas.`);
});
L.controles.append(el("div", { className: "fila" }, suelta, granja, quitar, boton("Volver al ejemplo", () => { cargar(EJEMPLO); granja.textContent = "Hacer trampa: granja de enlaces"; })), s.nodo, modo.nodo, el("div", { className: "fila" }, desde.nodo, hasta.nodo, enlazar),
  el("p", { className: "ayuda-lab", textContent: "Toca el fondo para añadir una página. Arrastra de una página a otra para enlazarlas, o para quitar el enlace. Toca un enlace para borrarlo y una página para ver de dónde le vienen las visitas." }));
cargar(EJEMPLO);
