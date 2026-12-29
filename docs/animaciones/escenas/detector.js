import { num, tramo, turno, azar, normal } from '../nucleo/lienzo.js';

// Tres objetos en un dibujo de 100 × 60. Las propuestas y su confianza están simuladas; el solape y la limpieza se calculan.
const OBJ = [{ c: 'casa', b: [8, 18, 40, 54] }, { c: 'árbol', b: [54, 12, 74, 54] }, { c: 'árbol', b: [62, 15, 82, 54] }], NX = 10, NY = 6;
const area = ([a, b, c, d]) => Math.max(0, c - a) * Math.max(0, d - b), corte = (p, q) => [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])];
const iou = (p, q) => { const i = area(corte(p, q)); return i / (area(p) + area(q) - i); };
const r = azar(12), PROP = [];
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
  const cx = (x + 0.5) * 10, cy = (y + 0.5) * 10, cerca = OBJ.map((o) => { const [a, b, c, d] = o.b; return Math.hypot((cx - (a + c) / 2) / (c - a), (cy - (b + d) / 2) / (d - b)); }), m = cerca.indexOf(Math.min(...cerca)), dentro = cerca[m] < 0.48;
  const ruido = 1.2 + 5 * cerca[m], b = dentro ? OBJ[m].b.map((z) => z + ruido * normal(r) * 0.8) : [cx - 5 - 9 * r(), cy - 4 - 8 * r(), cx + 5 + 9 * r(), cy + 4 + 8 * r()];
  const caja = [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(100, b[2]), Math.min(60, b[3])];
  PROP.push({ x, y, b: caja, c: dentro ? OBJ[m].c : r() < 0.5 ? 'casa' : 'árbol', p: dentro ? Math.min(0.98, 0.25 + 0.75 * iou(caja, OBJ[m].b) - 0.35 * cerca[m] + 0.04 * normal(r)) : 0.03 + 0.25 * r() });
}
const limpiar = (cs, t) => { const q = []; for (const c of [...cs].sort((a, b) => b.p - a.p)) if (!q.some((k) => k.c === c.c && iou(k.b, c.b) > t)) q.push(c); return q; };
const CONF = 0.5;

export default {
  titulo: 'De muchas cajas a la buena',
  entradilla: 'Cómo localiza un detector cada objeto y se queda con una sola caja para cada uno.',
  descripcion: 'Una rejilla sobre un dibujo con una casa y dos árboles. Cada celda propone una caja con su confianza, se descartan las débiles, se mide el solape entre cajas y se eliminan las repetidas.',
  controles: [{ id: 't', etiqueta: 'Solape máximo permitido', tipo: 'opciones', valor: '0.5', opciones: [['0.2', '0,2 (estricto)'], ['0.5', '0,5 (lo habitual)'], ['0.8', '0,8 (permisivo)']] }],
  preparar: ({ t }) => { const vivas = PROP.filter((c) => c.p >= CONF), fin = limpiar(vivas, +t), casas = vivas.filter((c) => c.c === 'casa').sort((a, b) => b.p - a.p), A = casas[0], B = casas.slice(1).sort((a, b) => iou(A.b, a.b) - iou(A.b, b.b))[0]; return { t: +t, vivas, fin, A, B, s: iou(A.b, B.b), i: corte(A.b, B.b) }; },
  pasos: (v, d) => {
    const n = d.fin.length, s = num(d.s, 2);
    return [
      { titulo: 'Decir qué hay y dónde', dur: 2.2, texto: `Un clasificador diría «casa» o «árbol». Un detector tiene que encerrar cada objeto en una caja. Para eso divide la imagen en ${NX * NY} celdas.` },
      { titulo: 'Cada celda propone una caja', dur: 3.4, texto: 'La red mira toda la imagen de una pasada. Cada celda da una caja, una clase y su confianza, de 0 a 1. Cuanto más gruesa la línea, más confianza. Aquí las propuestas son simuladas.' },
      { titulo: 'Fuera las que dudan', dur: 2.2, texto: `Se descartan las de confianza menor que ${num(CONF, 1)}. De ${PROP.length} cajas quedan ${d.vivas.length}, pero hay varias para cada objeto.` },
      { titulo: 'Medir cuánto se solapan', dur: 3, texto: `Dos cajas de la casa. Se divide el área que comparten entre el área que cubren juntas. Se llama IoU, va de 0 a 1 y aquí es ${s}.` },
      { titulo: 'Quitar las repetidas', dur: 3.6, texto: `Se elige la caja con más confianza y se borran las de su misma clase que se solapan con ella más de ${num(d.t, 1)}. Luego se repite con las que quedan. ${n === OBJ.length ? `Resultado: ${n} objetos y ${n} cajas.` : n < OBJ.length ? `Resultado: ${n} cajas para ${OBJ.length} objetos. Los dos árboles están juntos y se ha borrado uno bueno.` : `Resultado: ${n} cajas para ${OBJ.length} objetos. Se han colado repetidas.`}` },
    ];
  },
  alto: (W) => (W < 560 ? (W - 4) * 0.6 + 112 : Math.min(400, W * 0.432 + 22)),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, w = est ? W - 4 : Math.min(W * 0.72, (H - 12) / 0.6), E = w / 100, X = (z) => 2 + z * E, Y = (z) => 6 + z * E, h = 60 * E;
    const p0 = tramo(f(0), 0, 0.3), tenue = 1 - 0.45 * tramo(f(1), 0, 0.2);
    // Dibujo
    g.caja(X(0), Y(0), w, h, { relleno: 'panel', color: 'lineaFuerte', grosor: 1.5, radio: 4, alfa: p0 }); g.linea(X(0), Y(54), X(100), Y(54), { color: 'lineaFuerte', alfa: p0 * tenue });
    const o = { color: 'tinta', grosor: 2, alfa: p0 * tenue };
    g.caja(X(12), Y(33), 24 * E, 21 * E, { relleno: 'panel2', radio: 0, ...o }); g.camino([[X(8), Y(33)], [X(24), Y(18)], [X(40), Y(33)]], { cerrar: true, relleno: 'panel2', ...o }); g.caja(X(21), Y(42), 6 * E, 12 * E, { relleno: 'panel', radio: 0, ...o });
    for (const [c, y] of [[64, 23], [72, 26]]) { g.linea(X(c), Y(54), X(c), Y(y + 8), { ...o, grosor: 5 }); g.circulo(X(c), Y(y), 10.5 * E, { relleno: 'panel2', ...o }); }
    // Rejilla
    const rj = tramo(f(0), 0.45, 1) * (1 - tramo(f(2), 0, 0.3));
    if (rj > 0) { for (let i = 1; i < NX; i++) g.linea(X(i * 10), Y(0), X(i * 10), Y(60 * rj), { color: 'lineaFuerte', grosor: 1, alfa: 0.6 * rj }); for (let i = 1; i < NY; i++) g.linea(X(0), Y(i * 10), X(100 * rj), Y(i * 10), { color: 'lineaFuerte', grosor: 1, alfa: 0.6 * rj }); }
    const col = (c) => (c.c === 'casa' ? 'd1' : 'd5'), caja = (c, a, gr) => a > 0 && g.caja(X(c.b[0]), Y(c.b[1]), (c.b[2] - c.b[0]) * E, (c.b[3] - c.b[1]) * E, { color: col(c), grosor: gr, radio: 3, alfa: a });
    const debil = tramo(f(2), 0.1, 0.6), par = tramo(f(3), 0, 0.2) * (1 - tramo(f(4), 0, 0.1)), nms = f(4);
    if (f(1) > 0) PROP.forEach((c, i) => {
      const a = tramo(f(1) * 1.15, (i / PROP.length) * 0.9, (i / PROP.length) * 0.9 + 0.15), viva = c.p >= CONF, esPar = c === d.A || c === d.B;
      let z = a * (viva ? 0.9 : 0.55 * (1 - debil)) * (1 - par * (esPar ? 0 : 0.88));
      if (viva && nms > 0.1) { const k = d.fin.indexOf(c); if (k < 0) { const q = d.fin.findIndex((m) => m.c === c.c && iou(m.b, c.b) > d.t); z *= 1 - tramo(nms, 0.2 + (0.6 * q) / d.fin.length, 0.4 + (0.6 * q) / d.fin.length); } }
      caja(c, z, 0.8 + 3.2 * c.p);
      if (f(1) < 1 && a > 0 && a < 1) g.caja(X(c.x * 10), Y(c.y * 10), 10 * E, 10 * E, { relleno: 'marcador', radio: 0, alfa: 0.7 * Math.sin(Math.PI * a) });
    });
    // Intersección y unión
    if (par > 0) {
      const q = tramo(f(3), 0.25, 0.5) * par, q2 = tramo(f(3), 0.5, 0.75) * par, K = (b, e) => g.caja(X(b[0]), Y(b[1]), (b[2] - b[0]) * E, (b[3] - b[1]) * E, { radio: 3, ...e });
      K(d.A.b, { relleno: 'd1', alfaRelleno: 0.22, alfa: q2 }); K(d.B.b, { relleno: 'd1', alfaRelleno: 0.22, alfa: q2 }); K(d.i, { relleno: 'marcador', alfaRelleno: 0.75, alfa: q }); caja(d.A, par, 3.5); caja(d.B, par, 3.5);
    }
    // Panel
    const xp = est ? 2 : w + 28, y = est ? h + 34 : 30, ln = est ? 27 : 34, T = est ? 15 : 17;
    const fila = (c, t, i, a) => { g.caja(xp, y + i * ln - 8, 16, 16, { ...c, radio: 3, alfa: a }); g.texto(t, xp + 24, y + i * ln, { tam: est ? 14 : 15, alfa: a }); };
    if (f(1) > 0 && par < 1 && f(4) === 0) { const a = tramo(f(1), 0, 0.2) * (1 - par); g.texto(`${f(2) > 0 ? d.vivas.length + Math.round((PROP.length - d.vivas.length) * (1 - debil)) : Math.round(PROP.length * tramo(f(1), 0, 1))} cajas`, xp, y, { tam: est ? 18 : 24, peso: 700, alfa: a }); fila({ color: 'd1', grosor: 2.5 }, 'casa', 1.1, a); fila({ color: 'd5', grosor: 2.5 }, 'árbol', 1.95, a); }
    if (par > 0) {
      const q = tramo(f(3), 0.25, 0.5) * par, q2 = tramo(f(3), 0.5, 0.75) * par, q3 = tramo(f(3), 0.75, 1) * par, I = Math.round(area(d.i)), U = Math.round(area(d.A.b) + area(d.B.b) - area(d.i));
      fila({ relleno: 'marcador' }, `Comparten: ${I}`, 0, q); fila({ relleno: 'd1', alfaRelleno: 0.4 }, `Cubren juntas: ${U}`, 1, q2); g.texto(`${I} / ${U} = ${num(d.s, 2)}`, xp, y + 2.2 * ln, { tam: T + 2, peso: 700, alfa: q3 });
    }
    if (nms > 0) {
      d.fin.forEach((c, k) => {
        const a = tramo(nms, 0.12 + (0.6 * k) / d.fin.length, 0.25 + (0.6 * k) / d.fin.length), s = `${c.c} ${num(c.p, 2)}`, tw = g.ancho(s, { tam: 13, peso: 600 }) + 10; caja(c, a, 4);
        if (k < 6) { const sub = d.fin.slice(0, k).some((m) => Math.abs(m.b[1] - c.b[1]) < 9 && c.b[0] < m.b[2] && m.b[0] < c.b[2]); if (!sub || d.fin.length <= 3) { const der = sub && c.b[0] > 50, xt = der ? X(c.b[2]) - tw + 14 : X(c.b[0]), yt = sub ? Y(c.b[3]) - 22 : Y(c.b[1]) - 9; g.caja(xt, yt, tw, 19, { relleno: col(c), radio: 3, alfa: a }); g.texto(s, xt + 5, yt + 9.5, { tam: 13, peso: 600, color: 'fondo', alfa: a }); } }
      });
      const a = tramo(nms, 0.75, 1); g.texto(`${d.fin.length} cajas`, xp, y, { tam: est ? 18 : 24, peso: 700, alfa: a }); g.texto(`para ${OBJ.length} objetos`, est ? xp + 80 : xp, est ? y : y + 28, { tam: 15, color: 'suave', alfa: a });
    }
  },
};
