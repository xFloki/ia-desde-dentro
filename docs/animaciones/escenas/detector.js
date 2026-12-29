import { num, tramo, limitar, azar, normal } from '../nucleo/lienzo.js';

// Tres objetos en un dibujo de 100 × 60. Las propuestas y su confianza están simuladas; el solape y la limpieza se calculan.
const OBJ = [{ c: 'casa', b: [8, 18, 40, 54] }, { c: 'árbol', b: [54, 12, 74, 54] }, { c: 'árbol', b: [62, 15, 82, 54] }], NX = 10, NY = 6;
const area = ([a, b, c, d]) => Math.max(0, c - a) * Math.max(0, d - b), corte = (p, q) => [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])];
const iou = (p, q) => { const i = area(corte(p, q)); return i / (area(p) + area(q) - i); };
const r = azar(12), PROP = [];
for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
  const cx = (x + 0.5) * 10, cy = (y + 0.5) * 10, cerca = OBJ.map((o) => { const [a, b, c, d] = o.b; return Math.hypot((cx - (a + c) / 2) / (c - a), (cy - (b + d) / 2) / (d - b)); }), m = cerca.indexOf(Math.min(...cerca)), dentro = cerca[m] < 0.48;
  const ruido = 1.2 + 5 * cerca[m], b = dentro ? OBJ[m].b.map((z) => z + ruido * normal(r) * 0.8) : [cx - 5 - 9 * r(), cy - 4 - 8 * r(), cx + 5 + 9 * r(), cy + 4 + 8 * r()];
  const caja = [Math.max(0, b[0]), Math.max(0, b[1]), Math.min(100, b[2]), Math.min(60, b[3])];
  PROP.push({ x, y, o: dentro ? m : -1, b: caja, c: dentro ? OBJ[m].c : r() < 0.5 ? 'casa' : 'árbol', p: dentro ? Math.min(0.98, 0.25 + 0.75 * iou(caja, OBJ[m].b) - 0.35 * cerca[m] + 0.04 * normal(r)) : 0.03 + 0.25 * r() });
}
const limpiar = (cs, t) => { const q = []; for (const c of [...cs].sort((a, b) => b.p - a.p)) if (!q.some((k) => k.c === c.c && iou(k.b, c.b) > t)) q.push(c); return q; };
const CONF = 0.5, dec = (z) => num(z, Math.abs(z * 10 - Math.round(z * 10)) < 1e-6 ? 1 : 2), mover = (b, dx) => [b[0] + dx, b[1], Math.min(100, b[2] + dx), b[3]];
// La pareja del paso 4: la caja más segura de la casa y la que menos se solapa con ella entre las seguras.
const CASAS = PROP.filter((c) => c.c === 'casa' && c.p >= CONF).sort((a, b) => b.p - a.p), iA = PROP.indexOf(CASAS[0]), iB = PROP.indexOf(CASAS.slice(1).sort((a, b) => iou(CASAS[0].b, a.b) - iou(CASAS[0].b, b.b))[0]);

export default {
  titulo: 'De muchas cajas a la buena',
  entradilla: 'Cómo localiza un detector cada objeto y se queda con una sola caja para cada uno.',
  descripcion: 'Una rejilla sobre un dibujo con una casa y dos árboles. Cada celda propone una caja con su confianza, se descartan las débiles, se mide el solape entre cajas y se eliminan las repetidas.',
  controles: [{ id: 't', etiqueta: 'Solape máximo permitido', tipo: 'rango', min: 0.1, max: 0.9, paso: 0.05, valor: 0.5 }, { id: 'conf', tipo: 'libre', valor: CONF }, { id: 'arbol', tipo: 'libre', valor: 0 }, { id: 'pareja', tipo: 'libre', valor: null }, { id: 'celda', tipo: 'libre', valor: null }],
  reto: { texto: 'Junta los árboles hasta que sus cajas se solapen más de 0,5 y consigue que cada objeto conserve su caja más segura, sin repetidas.', bien: 'El límite tiene que quedar por encima del solape entre los dos árboles y por debajo del que hay entre la mayoría de las repetidas. Si los árboles se juntan más, ese hueco desaparece y no hay límite que valga.',
    solucion: { t: 0.65, arbol: -4, conf: CONF, pareja: null }, paso: 5, logrado: (v, d) => d.entre > 0.5 && d.fin.length === OBJ.length && d.tops.every((c) => d.fin.includes(c)) },
  preparar({ t, conf, arbol, pareja, celda }) {
    const todas = PROP.map((c, i) => ({ ...c, b: c.o === 2 ? mover(c.b, arbol) : i === iA && pareja ? pareja.A : i === iB && pareja ? pareja.B : c.b })), obj = OBJ.map((o, i) => (i === 2 ? { ...o, b: mover(o.b, arbol) } : o));
    const vivas = todas.filter((c) => c.p >= conf), fin = limpiar(vivas, t), A = todas[iA], B = todas[iB], tops = obj.map((_, o) => vivas.filter((c) => c.o === o).sort((a, b) => b.p - a.p)[0]);
    // Una caja acierta si encierra bien un objeto de su clase que nadie había acertado antes
    const libres = new Set(obj); for (const c of fin) { const o = [...libres].filter((z) => z.c === c.c).sort((a, b) => iou(b.b, c.b) - iou(a.b, c.b))[0]; if (o && iou(o.b, c.b) >= 0.5) libres.delete(o); }
    const borrado = [...libres].some((o) => vivas.some((c) => c.c === o.c && iou(c.b, o.b) >= 0.5));
    return { t, conf, arbol, celda, todas, vivas, fin, A, B, s: iou(A.b, B.b), i: corte(A.b, B.b), hallados: obj.length - libres.size, borrado, tops, entre: tops[1] && tops[2] ? iou(tops[1].b, tops[2].b) : 0, varias: tops.every((x, o) => x && vivas.some((c) => c.o === o && c !== x)), dobles: vivas.filter((c) => c.o >= 0 && c !== tops[c.o]).map((c) => ({ c: c.c, z: iou(c.b, tops[c.o].b) })) };
  },
  pasos: (v, d) => {
    const n = d.fin.length, faltan = OBJ.length - d.hallados, sobran = n - d.hallados, cajas = n === 1 ? '1 caja' : `${n} cajas`;
    const res = !faltan && !sobran ? `Resultado: ${n} objetos y ${n} cajas.` : `Resultado: ${cajas} para ${OBJ.length} objetos.${faltan ? (d.borrado ? ' Hay cajas buenas que se han borrado por solaparse con otra.' : ' Alguno se ha quedado sin una caja que valga.') : ''}${sobran ? ' Se han colado repetidas o falsas.' : ''}`;
    return [
      { titulo: 'Decir qué hay y dónde', dur: 2.2, texto: `Un clasificador diría «casa» o «árbol». Un detector tiene que encerrar cada objeto en una caja. Para eso divide la imagen en ${NX * NY} celdas.` },
      { titulo: 'Cada celda propone una caja', dur: 3.4, texto: 'La red mira toda la imagen de una pasada. Cada celda da una caja, una clase y su confianza, de 0 a 1. Cuanto más gruesa la línea, más confianza. Aquí las propuestas son simuladas.', pista: 'Toca una celda para ver la caja que propone.' },
      { titulo: 'Fuera las que dudan', dur: 2.2, texto: `Se descartan las de confianza menor que ${dec(d.conf)}. De ${PROP.length} cajas ${d.vivas.length === 1 ? 'queda 1' : `quedan ${d.vivas.length}`}${d.varias ? ', pero hay varias para cada objeto' : ''}.${d.vivas.some((c) => c.o < 0) ? ' Con un límite tan bajo se cuelan cajas que no encierran nada.' : ''}`, pista: 'Arrastra el límite de confianza.' },
      { titulo: 'Medir cuánto se solapan', dur: 3, texto: `Dos cajas de la casa. Se divide el área que comparten entre el área que cubren juntas. Se llama IoU, va de 0 a 1 y aquí es ${num(d.s, 2)}.`, pista: 'Mueve y estira las dos cajas.' },
      { titulo: 'Quitar las repetidas', dur: 3.6, texto: `Se elige la caja con más confianza y se borran las de su misma clase que se solapan con ella más de ${dec(d.t)}. Luego se repite con las que quedan. ${res}`, pista: 'Arrastra el árbol de la derecha y el límite de solape.' },
    ];
  },
  alto: (W) => (W < 560 ? (W - 4) * 0.6 + 156 : Math.min(400, W * 0.432 + 22)),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, w = est ? W - 4 : Math.min(W * 0.72, (H - 12) / 0.6), E = w / 100, X = (z) => 2 + z * E, Y = (z) => 6 + z * E, h = 60 * E;
    const p0 = tramo(f(0), 0, 0.3), tenue = 1 - 0.45 * tramo(f(1), 0, 0.2);
    // Dibujo
    g.caja(X(0), Y(0), w, h, { relleno: 'panel', color: 'lineaFuerte', grosor: 1.5, radio: 4, alfa: p0 }); g.linea(X(0), Y(54), X(100), Y(54), { color: 'lineaFuerte', alfa: p0 * tenue });
    const o = { color: 'tinta', grosor: 2, alfa: p0 * tenue };
    g.caja(X(12), Y(33), 24 * E, 21 * E, { relleno: 'panel2', radio: 0, ...o }); g.camino([[X(8), Y(33)], [X(24), Y(18)], [X(40), Y(33)]], { cerrar: true, relleno: 'panel2', ...o }); g.caja(X(21), Y(42), 6 * E, 12 * E, { relleno: 'panel', radio: 0, ...o });
    for (const [c, y] of [[64, 23], [72 + d.arbol, 26]]) { g.linea(X(c), Y(54), X(c), Y(y + 8), { ...o, grosor: 5 }); g.circulo(X(c), Y(y), 10.5 * E, { relleno: 'panel2', ...o }); }
    // Rejilla
    const rj = tramo(f(0), 0.45, 1) * (1 - tramo(f(2), 0, 0.3));
    if (rj > 0) { for (let i = 1; i < NX; i++) g.linea(X(i * 10), Y(0), X(i * 10), Y(60 * rj), { color: 'lineaFuerte', grosor: 1, alfa: 0.6 * rj }); for (let i = 1; i < NY; i++) g.linea(X(0), Y(i * 10), X(100 * rj), Y(i * 10), { color: 'lineaFuerte', grosor: 1, alfa: 0.6 * rj }); }
    const col = (c) => (c.c === 'casa' ? 'd1' : 'd5'), caja = (c, a, gr) => a > 0 && g.caja(X(c.b[0]), Y(c.b[1]), (c.b[2] - c.b[0]) * E, (c.b[3] - c.b[1]) * E, { color: col(c), grosor: gr, radio: 3, alfa: a });
    const rotulo = (c) => `${c.c} ${num(c.p, 2)}`, largo = (c) => g.ancho(rotulo(c), { tam: 13, peso: 600 }) + 10, etq = (c, x, y, a) => { const q = Math.min(x, X(100) - largo(c)); g.caja(q, y, largo(c), 19, { relleno: col(c), radio: 3, alfa: a }); g.texto(rotulo(c), q + 5, y + 9.5, { tam: 13, peso: 600, color: 'fondo', alfa: a }); };
    const debil = tramo(f(2), 0.1, 0.6), par = tramo(f(3), 0, 0.2) * (1 - tramo(f(4), 0, 0.1)), nms = f(4);
    if (f(1) > 0) d.todas.forEach((c, i) => {
      const a = tramo(f(1) * 1.15, (i / PROP.length) * 0.9, (i / PROP.length) * 0.9 + 0.15), viva = c.p >= d.conf, esPar = c === d.A || c === d.B;
      let z = a * (viva ? 0.9 : 0.55 * (1 - debil)) * (d.celda !== null && f(1) === 1 && f(2) === 0 ? 0.3 : 1) * (1 - par * (esPar ? 0 : 0.88));
      if (viva && nms > 0.1) { const k = d.fin.indexOf(c); if (k < 0) { const q = d.fin.findIndex((m) => m.c === c.c && iou(m.b, c.b) > d.t); z *= 1 - tramo(nms, 0.2 + (0.6 * q) / d.fin.length, 0.4 + (0.6 * q) / d.fin.length) * 0.86; } }
      caja(c, z, 0.8 + 3.2 * c.p);
      if (f(1) < 1 && a > 0 && a < 1) g.caja(X(c.x * 10), Y(c.y * 10), 10 * E, 10 * E, { relleno: 'marcador', radio: 0, alfa: 0.7 * Math.sin(Math.PI * a) });
    });
    if (f(1) === 1 && f(2) === 0) {
      d.todas.forEach((c, i) => g.zona(X(c.x * 10), Y(c.y * 10), 10 * E, 10 * E, 'celda', (z) => (z === i ? null : i), { puesto: d.celda === i, etiqueta: `Celda ${i + 1}: propone ${c.c} con confianza ${num(c.p, 2)}` }));
      const c = d.todas[d.celda]; if (c) { g.caja(X(c.x * 10), Y(c.y * 10), 10 * E, 10 * E, { relleno: 'marcador', alfaRelleno: 0.85, color: 'marcadorTinta', radio: 2 }); caja(c, 1, 2 + 3.2 * c.p); etq(c, X(c.b[0]), Y(c.b[1]) > 22 ? Y(c.b[1]) - 9 : Y(c.b[1]) + 2, 1); }
    }
    // Intersección y unión
    if (par > 0) {
      const q = tramo(f(3), 0.25, 0.5) * par, q2 = tramo(f(3), 0.5, 0.75) * par, K = (b, e) => g.caja(X(b[0]), Y(b[1]), (b[2] - b[0]) * E, (b[3] - b[1]) * E, { radio: 3, ...e });
      K(d.A.b, { relleno: 'd1', alfaRelleno: 0.22, alfa: q2 }); K(d.B.b, { relleno: 'd1', alfaRelleno: 0.22, alfa: q2 }); K(d.i, { relleno: 'marcador', alfaRelleno: 0.75, alfa: q }); caja(d.A, par, 3.5); caja(d.B, par, 3.5);
      if (f(3) === 1 && f(4) === 0) {
        const con = (k, b) => ({ A: d.A.b, B: d.B.b, [k]: b }), px = (x) => (x - 2) / E, py = (y) => (y - 6) / E, [a0, a1, a2, a3] = d.A.b, [b0, b1, b2, b3] = d.B.b, bw = b2 - b0, bh = b3 - b1;
        const tira = (x, y, mv, etiqueta) => { g.circulo(x, y, 6, { relleno: 'd1', color: 'fondo', grosor: 2 }); g.asa(x, y, 'pareja', mv, { etiqueta, r: 13 }); };
        tira(X(a0), Y(a1), (x, y) => con('A', [limitar(px(x), 0, a2 - 8), limitar(py(y), 0, a3 - 8), a2, a3]), 'Esquina de la primera caja');
        tira(X(b2), Y(b3), (x, y) => con('B', [b0, b1, limitar(px(x), b0 + 8, 100), limitar(py(y), b1 + 8, 60)]), 'Esquina de la segunda caja');
        tira(X((b0 + b2) / 2), Y((b1 + b3) / 2), (x, y) => { const q = limitar(px(x) - bw / 2, 0, 100 - bw), z = limitar(py(y) - bh / 2, 0, 60 - bh); return con('B', [q, z, q + bw, z + bh]); }, 'Segunda caja entera');
      }
    }
    // Panel
    const xp = est ? 2 : w + 28, y = est ? h + 34 : 30, ln = est ? 27 : 34, T = est ? 15 : 17;
    const fila = (c, t, i, a) => { g.caja(xp, y + i * ln - 8, 16, 16, { ...c, radio: 3, alfa: a }); g.texto(t, xp + 24, y + i * ln, { tam: est ? 14 : 15, alfa: a }); };
    /** Regla de 0 a 1 con un punto por caja, apilados, y el límite que decide. */
    const xr = est ? 134 : xp + 6, wr = W - xr - (est ? 14 : 16), yr = est ? h + 118 : Math.min(H - 48, 258), regla = (ps, lim, id, titulo, borraDer, a, cae) => {
      if (a <= 0) return;
      const XR = (z) => xr + z * wr, r1 = est ? 3.4 : 3.8, pila = {}, listo = a === 1 && cae >= 1;
      if (lim !== null) { const xa = borraDer ? XR(lim) : xr, xb = borraDer ? xr + wr : XR(lim); g.caja(xa, yr - 82, xb - xa, 82, { relleno: 'd4', alfaRelleno: 0.13, radio: 2, alfa: a }); }
      g.linea(xr, yr, xr + wr, yr, { color: 'lineaFuerte', grosor: 1.5, alfa: a }); g.texto('0', xr, yr + 12, { alin: 'center', tam: 13, color: 'suave', alfa: a }); g.texto('1', xr + wr, yr + 12, { alin: 'center', tam: 13, color: 'suave', alfa: a });
      g.texto(titulo, xr + wr / 2, yr + 27, { alin: 'center', tam: 13, color: 'suave', alfa: a });
      ps.forEach((c, i) => { const k = Math.min(19, Math.floor(c.z * 20)), n = (pila[k] = (pila[k] ?? 0) + 1), q = limitar((cae * 1.15 - (i / ps.length) * 0.9) / 0.15), fuera = lim !== null && (borraDer ? c.z > lim : c.z < lim); g.circulo(XR((k + 0.5) / 20), yr + 2 - (n - 0.5) * 2 * r1 - 4, r1, { relleno: fuera ? 'fondo' : col(c), color: col(c), grosor: 1.5, alfa: a * q }); });
      if (lim !== null) {
        g.linea(XR(lim), yr - 84, XR(lim), yr + 4, { color: 'd4', grosor: 3, alfa: a }); g.texto(dec(lim), XR(lim), yr - 105, { alin: 'center', tam: 15, peso: 700, alfa: a });
        if (listo) { const [a0, b0, pa] = id === 't' ? [0.1, 0.9, 0.05] : [0.1, 0.85, 0.05]; g.circulo(XR(lim), yr - 84, 6, { relleno: 'd4', color: 'fondo', grosor: 2 }); g.asa(XR(lim), yr - 84, id, (x) => +limitar(Math.round((x - xr) / wr / pa) * pa, a0, b0).toFixed(2), { eje: 'x', r: 12, paso: wr * pa, etiqueta: `${id === 't' ? 'Solape máximo permitido' : 'Confianza mínima'}: ${dec(lim)}` }); }
      }
    };
    if (f(1) > 0 && par < 1 && f(4) === 0) {
      const a = tramo(f(1), 0, 0.2) * (1 - par), lim = tramo(f(2), 0, 0.2) > 0 ? d.conf : null;
      const nc = f(2) > 0 ? d.vivas.length + Math.round((PROP.length - d.vivas.length) * (1 - debil)) : Math.round(PROP.length * tramo(f(1), 0, 1)); g.texto(nc === 1 ? '1 caja' : `${nc} cajas`, xp, y, { tam: est ? 18 : 24, peso: 700, alfa: a }); fila({ color: 'd1', grosor: 2.5 }, 'casa', 1.1, a); fila({ color: 'd5', grosor: 2.5 }, 'árbol', 1.95, a);
      regla(d.todas.map((c) => ({ c: c.c, z: c.p })), lim, 'conf', 'Confianza', false, a, lim === null ? f(1) : f(2) === 1 ? 1 : 0.999 + f(2) * 0.0005);
    }
    if (par > 0) {
      const q = tramo(f(3), 0.25, 0.5) * par, q2 = tramo(f(3), 0.5, 0.75) * par, q3 = tramo(f(3), 0.75, 1) * par, I = Math.round(area(d.i)), U = Math.round(area(d.A.b) + area(d.B.b) - area(d.i));
      fila({ relleno: 'marcador' }, `Comparten: ${I}`, 0, q); fila({ relleno: 'd1', alfaRelleno: 0.4 }, `Cubren juntas: ${U}`, 1, q2); g.texto(`${I} / ${U} = ${num(d.s, 2)}`, xp, y + 2.2 * ln, { tam: T + 2, peso: 700, alfa: q3 });
      const se = d.s > d.t; (est ? [`${se ? 'Más' : 'No más'} de ${dec(d.t)}: ${se ? 'se borra la menos segura' : 'se quedan las dos'}`] : [`${se ? 'Más' : 'No más'} de ${dec(d.t)}:`, se ? 'se borra la menos segura' : 'se quedan las dos']).forEach((z, i) => g.texto(z, xp, y + 3.2 * ln + i * 21, { tam: 14, color: se ? 'd4' : 'd5', peso: 600, alfa: q3 }));
    }
    if (nms > 0) {
      const puestas = [];
      d.fin.forEach((c, k) => {
        const a = tramo(nms, 0.12 + (0.6 * k) / d.fin.length, 0.25 + (0.6 * k) / d.fin.length), tw = largo(c); caja(c, a, 4);
        // El rótulo va arriba o abajo de su caja, donde no pise a otro; si no cabe, no se pone
        const x0 = X(c.b[0]), x1 = X(c.b[2]) - tw, sitio = [[x0, Y(c.b[1]) - 9], [x1, Y(c.b[3]) - 10], [x0, Y(c.b[3]) - 10], [x1, Y(c.b[1]) - 9]].map(([x, z]) => [limitar(x, X(0), X(100) - tw), limitar(z, Y(0), Y(60) - 19)]).find(([x, z]) => puestas.every(([p, q, w1]) => x > p + w1 + 2 || p > x + tw + 2 || Math.abs(q - z) > 21));
        if (sitio && k < 6) { puestas.push([...sitio, tw, c, a]); }
      });
      puestas.forEach(([x, z, , c, a]) => etq(c, x, z, a));
      const a = tramo(nms, 0.75, 1); g.texto(d.fin.length === 1 ? '1 caja' : `${d.fin.length} cajas`, xp, y, { tam: est ? 18 : 24, peso: 700, alfa: a }); g.texto(`para ${OBJ.length} objetos`, xp, y + (est ? 22 : 28), { tam: 15, color: 'suave', alfa: a });
      regla(d.dobles, d.t, 't', 'Solape entre repetidas', true, a, 1);
      if (d.entre > 0) { const x = xr + d.entre * wr, yy = yr - (est ? 58 : 60); g.linea(x, yr, x, yy, { color: 'tinta', grosor: 2.5, raya: [4, 3], alfa: a }); }
      if (d.tops[1] && d.tops[2]) { g.linea(xp, y + (est ? 48 : 60), xp + 18, y + (est ? 48 : 60), { color: 'tinta', grosor: 2.5, raya: [4, 3], alfa: a }); g.texto('entre árboles', xp + 24, y + (est ? 48 : 60), { tam: est ? 13 : 15, alfa: a }); g.texto(num(d.entre, 2), xp + 24, y + (est ? 65 : 80), { tam: 15, peso: 600, alfa: a }); }
      if (nms === 1) { const x = X(72 + d.arbol), yy = Y(26); g.circulo(x, yy, 6, { relleno: 'd5', color: 'fondo', grosor: 2 }); g.asa(x, yy, 'arbol', (q) => Math.round(limitar((q - 2) / E - 72, -8, 17)), { eje: 'x', r: 14, paso: E, etiqueta: 'Árbol de la derecha' }); }
    }
  },
};
