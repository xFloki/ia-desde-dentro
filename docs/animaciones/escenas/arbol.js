import { num, tramo, turno, limitar, mezcla, azar } from '../nucleo/lienzo.js';

// Árbol y bosque entrenados de verdad. Plantas inventadas: florecen (1) si el riego y el sol están equilibrados.
const cierto = (x, y) => +((x - 0.5) ** 2 / 0.1 + (y - 0.56) ** 2 / 0.085 < 1), r = azar(23), PTS = [];
while (PTS.length < 54) { const x = 0.03 + 0.94 * r(), y = 0.03 + 0.94 * r(); if (PTS.every((p) => Math.hypot(p.x - x, p.y - y) > 0.07)) PTS.push({ x, y, c: cierto(x, y) }); }
const RARO = PTS.reduce((a, b) => (Math.hypot(b.x - 0.72, b.y - 0.1) < Math.hypot(a.x - 0.72, a.y - 0.1) ? b : a)); RARO.c = 1;
const gini = (ps) => { const p = ps.reduce((s, q) => s + q.c, 0) / (ps.length || 1); return 2 * p * (1 - p); };
/** Mezcla que queda tras cada corte posible en un eje. */
const cortes = (ps, e) => { const o = [...ps].sort((a, b) => a[e] - b[e]), s = []; for (let i = 1; i < o.length; i++) if (o[i][e] > o[i - 1][e]) { const A = o.slice(0, i), B = o.slice(i); s.push({ e, z: (o[i][e] + o[i - 1][e]) / 2, g: (A.length * gini(A) + B.length * gini(B)) / o.length }); } return s; };
const crecer = (ps, caja = [0, 0, 1, 1], n = 0) => {
  const nodo = { ps, caja, n, p: ps.reduce((s, q) => s + q.c, 0) / ps.length };
  if (gini(ps) === 0) return nodo;
  const c = [...cortes(ps, 'x'), ...cortes(ps, 'y')].sort((a, b) => a.g - b.g)[0]; if (!c) return nodo;
  const [a, b, d, f] = caja; nodo.corte = c;
  nodo.a = crecer(ps.filter((q) => q[c.e] < c.z), c.e === 'x' ? [a, b, c.z, f] : [a, b, d, c.z], n + 1); nodo.b = crecer(ps.filter((q) => q[c.e] >= c.z), c.e === 'x' ? [c.z, b, d, f] : [a, c.z, d, f], n + 1);
  return nodo;
};
const decir = (t, x, y) => { while (t.corte) t = (t.corte.e === 'x' ? x : y) < t.corte.z ? t.a : t.b; return t.p; };
const RAIZ = crecer(PTS), CX = cortes(PTS, 'x'), CY = cortes(PTS, 'y'), MEJOR = RAIZ.corte, NODOS = [];
for (let cola = [RAIZ]; cola.length;) { const n = cola.shift(); NODOS.push(n); if (n.corte) cola.push(n.a, n.b); }
const DIV = NODOS.filter((n) => n.corte), HOJAS = NODOS.filter((n) => !n.corte), PROF = Math.max(...NODOS.map((n) => n.n)), PRIM = DIV.filter((n) => n.n < 2).length;
HOJAS.sort((a, b) => a.orden - b.orden); (function poner(n, c) { if (n.corte) { poner(n.a, c); poner(n.b, c); n.u = (n.a.u + n.b.u) / 2; } else n.u = (c.i++ + 0.5) / HOJAS.length; })(RAIZ, { i: 0 });
const rb = azar(10), BOSQUE = [...Array(100)].map(() => crecer(PTS.map(() => PTS[Math.floor(rb() * PTS.length)])));
const rt = azar(99), EXAMEN = [...Array(1500)].map(() => { const x = rt(), y = rt(); return [x, y, cierto(x, y)]; }), acierto = (h) => EXAMEN.reduce((s, [x, y, c]) => s + ((h(x, y) > 0.5) === !!c), 0) / EXAMEN.length;
const SOLO = acierto((x, y) => decir(RAIZ, x, y)), Q = 32, EJE = { x: 'riego', y: 'sol' };

export default {
  titulo: 'Un árbol de decisión',
  entradilla: 'Cómo aprende un modelo a base de preguntas de sí o no, y por qué un bosque acierta más.',
  descripcion: 'Puntos de dos clases en un plano. Se prueban cortes verticales y horizontales, se elige el que mejor separa y se repite en cada mitad hasta memorizar un punto raro. La media de muchos árboles suaviza la frontera.',
  controles: [{ id: 'n', etiqueta: 'Árboles del bosque', tipo: 'opciones', valor: '100', opciones: [['3', '3'], ['20', '20'], ['100', '100']] }],
  preparar: ({ n }) => { const B = BOSQUE.slice(0, +n), h = (x, y) => B.reduce((s, t) => s + decir(t, x, y), 0) / B.length; return { n: +n, mapa: [...Array(Q * Q)].map((_, i) => h(((i % Q) + 0.5) / Q, (Math.floor(i / Q) + 0.5) / Q)), ac: acierto(h) }; },
  pasos: (v, d) => [
    { titulo: 'Dos clases mezcladas', dur: 2.2, texto: `Cada punto es una planta inventada, según cuánto riego y sol recibe. Las verdes florecen y las azules no. Hay una rara, abajo a la derecha, que florece contra todo pronóstico.` },
    { titulo: 'Se prueban todos los cortes', dur: 6, texto: `Un corte es una pregunta: «¿tiene más ${EJE[MEJOR.e]} que esto?». Para cada uno se mide la mezcla de clases que queda a los lados. Gana el que la deja más baja: pasa de ${num(gini(PTS))} a ${num(MEJOR.g)}.` },
    { titulo: 'Y se repite en cada trozo', dur: 3.4, texto: 'Cada lado se trata como un problema nuevo, con su propio mejor corte. Las preguntas encadenadas forman un árbol, y se puede leer de arriba abajo.' },
    { titulo: 'Si no se frena, memoriza', dur: 5, texto: `Sigue hasta que no queda mezcla: ${HOJAS.length} trozos y ningún fallo con estos puntos. Pero le ha hecho un hueco a la planta rara. Con plantas nuevas acierta el ${num(100 * SOLO, 0)} %.` },
    { titulo: 'Muchos árboles, una media', dur: 3.4, texto: `Se entrenan ${d.n} árboles, cada uno con un sorteo distinto de los mismos puntos, y se hace la media. ${d.ac > SOLO + 0.004 ? `La frontera se suaviza y con plantas nuevas acierta el ${num(100 * d.ac, 0)} %` : `Con tan pocos árboles aún no mejora: acierta el ${num(100 * d.ac, 0)} %`}. Un bosque aleatorio sortea además qué preguntas se pueden hacer.` },
  ],
  alto: (W) => (W < 560 ? W + 130 : 390),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, L = est ? W - 60 : 316, x0 = 26, y0 = 8, X = (z) => x0 + z * L, Y = (z) => y0 + (1 - z) * L, col = (c) => (c > 0.5 ? 'd5' : 'd1');
    g.caja(x0, y0, L, L, { relleno: 'panel', color: 'lineaFuerte', grosor: 1.5, radio: 2 });
    const T3 = f(2) * PRIM, T4 = f(3) * (DIV.length - PRIM), hechos = f(3) > 0 ? PRIM + T4 : f(2) > 0 ? Math.max(1, T3) : 0, bos = tramo(f(4), 0, 0.5);
    const listo = (n) => limitar(hechos - DIV.indexOf(n)), hay = (n) => { if (n === RAIZ) return true; const p = DIV.find((q) => q.a === n || q.b === n); return listo(p) >= 1; };
    // Zonas
    if (hechos > 0 && bos < 1) for (const n of NODOS) { if (!hay(n) || (n.corte && listo(n) >= 1)) continue; const [a, b, c, e] = n.caja; g.caja(X(a), Y(e), (c - a) * L, (e - b) * L, { relleno: col(n.p), alfaRelleno: 0.05 + 0.5 * Math.abs(n.p - 0.5), radio: 0, alfa: 1 - bos }); }
    if (bos > 0) for (let i = 0; i < Q * Q; i++) { const p = d.mapa[i]; const R = Math.round, a = R(X((i % Q) / Q)), b = R(Y((Math.floor(i / Q) + 1) / Q)); g.caja(a, b, R(X((i % Q + 1) / Q)) - a, R(Y(Math.floor(i / Q) / Q)) - b, { relleno: col(p), alfaRelleno: 0.62 * Math.abs(p - 0.5), radio: 0, alfa: bos }); }
    // Cortes hechos
    if (hechos > 0) DIV.forEach((n) => { const q = tramo(listo(n), 0.1, 0.8); if (q <= 0) return; const [a, b, c, e] = n.caja, z = n.corte.z; if (n.corte.e === 'x') g.linea(X(z), Y(b), X(z), Y(mezcla(b, e, q)), { color: 'tinta', grosor: 3 - Math.min(1.8, n.n * 0.6), alfa: 1 - bos }); else g.linea(X(a), Y(z), X(mezcla(a, c, q)), Y(z), { color: 'tinta', grosor: 3 - Math.min(1.8, n.n * 0.6), alfa: 1 - bos }); });
    // Barrido
    const s = f(1), s1 = tramo(s, 0.02, 0.42), s2 = tramo(s, 0.46, 0.86), ba = tramo(s, 0, 0.05) * (1 - tramo(f(2), 0, 0.15)), gan = tramo(s, 0.88, 1);
    if (ba > 0) {
      if (gan < 1) { if (s < 0.44) g.linea(X(s1), Y(0), X(s1), Y(1), { color: 'd4', grosor: 3, alfa: ba }); else g.linea(X(0), Y(s2), X(1), Y(s2), { color: 'd4', grosor: 3, alfa: ba }); }
      if (gan > 0) { const z = MEJOR.z, o = { color: 'tinta', grosor: 3.5, alfa: gan * ba }; if (MEJOR.e === 'x') g.linea(X(z), Y(0), X(z), Y(1), o); else g.linea(X(0), Y(z), X(1), Y(z), o); }
    }
    PTS.forEach((p, i) => { const e = turno(f(0), i, PTS.length, 0.9); g.circulo(X(p.x), Y(p.y), est ? 5 : 6, { relleno: col(p.c), color: 'panel', grosor: 1.5, alfa: e }); });
    const ra = Math.max(tramo(f(0), 0.8, 1) * (1 - tramo(f(1), 0, 0.1)), tramo(f(3), 0.85, 1)); if (ra > 0) g.circulo(X(RARO.x), Y(RARO.y), 13, { color: 'tinta', grosor: 2.5, alfa: ra });
    g.texto('riego', X(1), Y(0) + 14, { alin: 'right', tam: 14, color: 'suave' }); g.c.save(); g.c.translate(x0 - 14, Y(1)); g.c.rotate(-Math.PI / 2); g.texto('sol', 0, 0, { alin: 'right', tam: 14, color: 'suave', girado: true }); g.c.restore();
    // Panel
    const xp = est ? 4 : x0 + L + 44, wp = est ? W - 8 : W - xp - 6, yp = est ? y0 + L + 40 : 14;
    if (f(1) > 0 && ba > 0) {
      const hc = est ? 46 : 92;
      [['x', CX, s1, est ? 'Cortes de riego' : 'Mezcla que deja cada corte de riego'], ['y', CY, s2, est ? 'Cortes de sol' : 'Mezcla que deja cada corte de sol']].forEach(([e, C, q, t], i) => {
        const w = est ? wp / 2 - 10 : wp, xx = est ? xp + i * (w + 20) : xp, yb = est ? yp + 26 + hc : yp + 24 + hc + i * (hc + 64), M = 0.46, gy = (z) => yb - ((z - 0.28) / (M - 0.28)) * hc, vis = C.filter((c) => c.z <= q);
        g.texto(t, xx, yb - hc - 16, { tam: 14, peso: 600, alfa: ba }); g.linea(xx, yb, xx + w, yb, { color: 'lineaFuerte', alfa: ba });
        g.camino(vis.map((c) => [xx + c.z * w, gy(c.g)]), { color: 'd4', grosor: 2.5, alfa: ba });
        const m = C.reduce((a, b) => (b.g < a.g ? b : a)), b = e === MEJOR.e ? gan : 0; if (q >= m.z) { g.circulo(xx + m.z * w, gy(m.g), b > 0 ? 7 : 5, { relleno: b > 0 ? 'marcador' : 'd4', color: b > 0 ? 'marcadorTinta' : 'fondo', grosor: 2, alfa: ba }); g.texto(num(m.g), xx + m.z * w, yb + 14, { alin: 'center', tam: 14, peso: b > 0 ? 700 : 500, alfa: ba * tramo(q, m.z, 1) }); }
      });
    }
    const ar = tramo(f(2), 0.05, 0.2) * (1 - tramo(f(4), 0, 0.15));
    if (ar > 0) {
      const ha = est ? 78 : 230, dy = ha / PROF, P = (n) => [xp + n.u * wp, yp + 8 + n.n * dy], rr = est ? 4 : 6.5;
      for (const n of DIV) if (hay(n) && listo(n) > 0) { const q = tramo(listo(n), 0.4, 1); for (const h of [n.a, n.b]) { const A = P(n), B = P(h); g.linea(...A, mezcla(A[0], B[0], q), mezcla(A[1], B[1], q), { color: 'lineaFuerte', grosor: 1.5, alfa: ar }); } }
      for (const n of NODOS) if (hay(n)) { const [x, y] = P(n); if (n.corte) g.circulo(x, y, rr, { relleno: 'panel', color: 'tinta', grosor: 2, alfa: ar }); else g.caja(x - rr, y - rr, 2 * rr, 2 * rr, { relleno: col(n.p), radio: 2, alfa: ar }); if (!est && n.corte && n.n < 2 && hechos < PRIM + 0.5) g.texto(`¿${EJE[n.corte.e]} > ${num(n.corte.z)}?`, x + (n.u > 0.7 ? -12 : 12), y - 4, { alin: n.u > 0.7 ? 'right' : 'left', tam: 14, peso: 600, alfa: ar * tramo(listo(n), 0.3, 0.8), halo: true }); }
      const q = tramo(f(3), 0.85, 1) * ar; if (!est) { g.texto(`${HOJAS.length} trozos`, xp, yp + ha + 46, { tam: 22, peso: 700, alfa: q }); g.texto(`con plantas nuevas: ${num(100 * SOLO, 0)} %`, xp, yp + ha + 76, { tam: 16, alfa: q }); }
    }
    if (bos > 0) [['Un árbol', SOLO, 'lineaFuerte'], [`${d.n} árboles`, d.ac, 'd5']].forEach(([t, z, c], i) => {
      const y = yp + (est ? 14 : 60) + i * (est ? 44 : 76), xb = est ? xp + 92 : xp, w = (est ? wp - 92 : wp) - 58, q = tramo(f(4), 0.35 + i * 0.2, 0.7 + i * 0.3); if (i === 0 && !est) g.texto('Aciertos con plantas nuevas', xp, y - 58, { tam: 14, color: 'suave', alfa: bos });
      g.texto(t, xp, est ? y : y - 24, { tam: 16, peso: 600, alfa: bos }); g.caja(xb, y - 11, z * w * q, 22, { relleno: c, radio: 3, alfa: bos }); g.texto(`${num(100 * z, 0)} %`, xb + z * w * q + 8, y, { tam: 16, peso: 700, alfa: q });
    });
  },
};
