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
const rt = azar(99), EXAMEN = [...Array(1500)].map(() => { const x = rt(), y = rt(); return [x, y, cierto(x, y)]; }), acierto = (h) => EXAMEN.reduce((s, [x, y, c]) => s + ((h(x, y) > 0.5) === !!c), 0) / EXAMEN.length;
const rb = azar(10), SORTEOS = [...Array(100)].map(() => PTS.map(() => Math.floor(rb() * PTS.length))), Q = 32, EJE = { x: 'water', y: 'sun' }, IR = PTS.indexOf(RARO);
/** Árbol, bosque y medidas para unas clases dadas. `cambios` son los puntos a los que se les ha dado la vuelta. */
const guardado = new Map(), entrenar = (cambios) => {
  const clave = [...cambios].sort((a, b) => a - b).join(); if (guardado.has(clave)) return guardado.get(clave);
  const P = PTS.map((p, i) => ({ ...p, c: cambios.includes(i) ? 1 - p.c : p.c })), raiz = crecer(P), nodos = [];
  for (let cola = [raiz]; cola.length;) { const n = cola.shift(); nodos.push(n); if (n.corte) cola.push(n.a, n.b); }
  const div = nodos.filter((n) => n.corte), hojas = nodos.filter((n) => !n.corte);
  (function poner(n, c) { if (n.corte) { poner(n.a, c); poner(n.b, c); n.a.padre = n.b.padre = n; n.u = (n.a.u + n.b.u) / 2; } else n.u = (c.i++ + 0.5) / hojas.length; })(raiz, { i: 0 });
  const r = { P, raiz, nodos, div, hojas, prof: Math.max(1, ...nodos.map((n) => n.n)), prim: div.filter((n) => n.n < 2).length, cx: cortes(P, 'x'), cy: cortes(P, 'y'), solo: acierto((x, y) => decir(raiz, x, y)), bosque: SORTEOS.map((s) => crecer(s.map((i) => P[i]))) };
  if (guardado.size > 30) guardado.clear(); guardado.set(clave, r); return r;
};

export default {
  titulo: 'A decision tree',
  entradilla: 'How a model learns through yes or no questions, and why a forest is right more often.',
  descripcion: 'Points of two classes on a plane. Vertical and horizontal cuts are tried, the one that separates best is chosen, and it is repeated in each half until an odd point is memorised. The average of many trees smooths the boundary.',
  controles: [{ id: 'n', etiqueta: 'Trees in the forest', tipo: 'opciones', valor: '100', opciones: [['3', '3'], ['20', '20'], ['100', '100']] },
    { id: 'cambios', tipo: 'libre', valor: [] }, { id: 'corte', tipo: 'libre', valor: null }, { id: 'planta', tipo: 'libre', valor: [0.42, 0.5] }],
  reto: { texto: 'Change the class of a single plant so that the tree needs fewer than 9 pieces.', bien: 'That plant did not fit in with its neighbours and forced cuts just for itself. One odd or badly recorded data point complicates the whole tree.', solucion: { cambios: [IR] }, paso: 4, logrado: (v, d) => v.cambios.length === 1 && d.hojas.length < 9 },
  preparar: ({ n, cambios, corte, planta }) => {
    const t = entrenar(cambios), B = t.bosque.slice(0, +n), h = (x, y) => B.reduce((s, q) => s + decir(q, x, y), 0) / B.length, mejor = t.raiz.corte, mio = corte ?? { e: mejor?.e ?? 'x', z: mejor?.z ?? 0.5 };
    const lado = (f) => t.P.filter((p) => f(p[mio.e] < mio.z)), A = lado((x) => x), C = lado((x) => !x), camino = [t.raiz];
    for (let q = t.raiz; q.corte;) camino.push((q = planta[q.corte.e === 'x' ? 0 : 1] < q.corte.z ? q.a : q.b));
    return { ...t, n: +n, mejor, mio: { ...mio, g: (A.length * gini(A) + C.length * gini(C)) / t.P.length }, planta, camino, votos: B.filter((q) => decir(q, ...planta) > 0.5).length, rara: t.P[IR].c === 1, mapa: [...Array(Q * Q)].map((_, i) => h(((i % Q) + 0.5) / Q, (Math.floor(i / Q) + 0.5) / Q)), ac: acierto(h) };
  },
  pasos: (v, d) => [
    { titulo: 'Two mixed classes', dur: 2.2, texto: `Each point is an invented plant, according to how much water and sun it gets. The green ones flower and the blue ones do not. ${d.rara ? 'There is an odd one, at the bottom right, that flowers against all odds.' : 'There is no longer an odd one at the bottom right.'}`, pista: 'Tap a plant to change its class.' },
    { titulo: 'Every cut is tried', dur: 6, texto: `A cut is a question: "does it get more ${EJE[d.mejor.e]} than this?". For each one, the mixture of classes left on either side is measured. The one that leaves it lowest wins: it goes from ${num(gini(d.P))} to ${num(d.mejor.g)}.`, pista: 'Drag the two cuts and try to improve the mixture.' },
    { titulo: 'And it repeats in each piece', dur: 3.4, texto: 'Each side is treated as a new problem, with its own best cut. The chained questions form a tree, and it can be read from top to bottom.', pista: 'Tap a plant to change its class and the tree is rebuilt.' },
    { titulo: 'If nothing stops it, it memorises', dur: 5, texto: `It goes on until there is no mixture left: ${d.hojas.length} pieces and not one mistake with these points.${d.rara ? ' But it has made a gap for the odd plant.' : ''} With new plants it is right ${num(100 * d.solo, 0)}% of the time.`, pista: 'Drag the new plant and follow its answers down the tree. Tap the others to change them.' },
    { titulo: 'Many trees, one average', dur: 3.4, texto: `${d.n} trees are trained, each on a different draw of the same points, and the average is taken. ${d.ac > d.solo + 0.004 ? `The boundary is smoothed and with new plants it is right ${num(100 * d.ac, 0)}% of the time` : `${d.n < 10 ? 'With so few trees' : 'Here'} it does not improve: it is right ${num(100 * d.ac, 0)}% of the time`}. A random forest also draws which questions may be asked.`, pista: 'Drag the new plant and see how many trees vote that it flowers.' },
  ],
  alto: (W) => (W < 560 ? W + 130 : 390),
  dibujar(g, { W, H, f, d }) {
    const { P: PTS, raiz: RAIZ, nodos: NODOS, div: DIV, hojas: HOJAS, prof: PROF, prim: PRIM, cx: CX, cy: CY, solo: SOLO, mejor: MEJOR } = d;
    const est = W < 560, L = est ? W - 60 : Math.min(316, W * 0.47), x0 = 26, y0 = 8, X = (z) => x0 + z * L, Y = (z) => y0 + (1 - z) * L, col = (c) => (c > 0.5 ? 'd5' : 'd1');
    g.caja(x0, y0, L, L, { relleno: 'panel', color: 'lineaFuerte', grosor: 1.5, radio: 2 });
    const T3 = f(2) * PRIM, T4 = f(3) * (DIV.length - PRIM), hechos = f(3) > 0 ? PRIM + T4 : f(2) > 0 ? Math.max(1, T3) : 0, bos = tramo(f(4), 0, 0.5);
    const listo = (n) => limitar(hechos - DIV.indexOf(n)), hay = (n) => { if (n === RAIZ) return true; return listo(n.padre) >= 1; };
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
    const ra = Math.max(tramo(f(0), 0.8, 1) * (1 - tramo(f(1), 0, 0.1)), tramo(f(3), 0.85, 1)); if (ra > 0 && d.rara) g.circulo(X(RARO.x), Y(RARO.y), 13, { color: 'tinta', grosor: 2.5, alfa: ra });
    g.texto('water', X(1), Y(0) + 14, { alin: 'right', tam: 14, color: 'suave' }); g.c.save(); g.c.translate(x0 - 14, Y(1)); g.c.rotate(-Math.PI / 2); g.texto('sun', 0, 0, { alin: 'right', tam: 14, color: 'suave', girado: true }); g.c.restore();
    // Panel
    const xp = est ? 4 : x0 + L + 44, wp = est ? W - 8 : W - xp - 6, yp = est ? y0 + L + 40 : 14;
    if (f(1) > 0 && ba > 0) {
      const hc = est ? 46 : 92;
      [['x', CX, s1, est || wp < 280 ? 'Water cuts' : 'Mixture left by each water cut'], ['y', CY, s2, est || wp < 280 ? 'Sun cuts' : 'Mixture left by each sun cut']].forEach(([e, C, q, t], i) => {
        const w = est ? wp / 2 - 10 : wp, xx = est ? xp + i * (w + 20) : xp, yb = est ? yp + 26 + hc : yp + 24 + hc + i * (hc + 64), M = 0.46, gy = (z) => yb - ((z - 0.28) / (M - 0.28)) * hc, vis = C.filter((c) => c.z <= q);
        g.texto(t, xx, yb - hc - 16, { tam: 14, peso: 600, alfa: ba }); g.linea(xx, yb, xx + w, yb, { color: 'lineaFuerte', alfa: ba });
        g.camino(vis.map((c) => [xx + c.z * w, gy(c.g)]), { color: 'd4', grosor: 2.5, alfa: ba });
        const m = C.reduce((a, b) => (b.g < a.g ? b : a)), b = e === MEJOR.e ? gan : 0; if (q >= m.z) { g.circulo(xx + m.z * w, gy(m.g), b > 0 ? 7 : 5, { relleno: b > 0 ? 'marcador' : 'd4', color: b > 0 ? 'marcadorTinta' : 'fondo', grosor: 2, alfa: ba }); g.texto(num(m.g), xx + m.z * w, yb + 14, { alin: 'center', tam: 14, peso: b > 0 ? 700 : 500, alfa: ba * tramo(q, m.z, 1) }); }
      });
    }
    const ar = tramo(f(2), 0.05, 0.2) * (1 - tramo(f(4), 0, 0.15));
    if (ar > 0) {
      const ha = est ? 78 : 230, dy = ha / PROF, P = (n) => [xp + n.u * wp, yp + 8 + n.n * dy], cam = f(3) === 1 && f(4) === 0 ? d.camino : [], rr = est ? 4 : 6.5;
      for (const n of DIV) if (hay(n) && listo(n) > 0) { const q = tramo(listo(n), 0.4, 1); for (const h of [n.a, n.b]) { const A = P(n), B = P(h); const va = cam.includes(h); g.linea(...A, mezcla(A[0], B[0], q), mezcla(A[1], B[1], q), { color: va ? 'tinta' : 'lineaFuerte', grosor: va ? 5 : 1.5, alfa: ar }); if (va) g.linea(...A, ...B, { color: 'marcador', grosor: 3 }); } }
      for (const n of NODOS) if (hay(n)) { const [x, y] = P(n); if (n.corte) g.circulo(x, y, rr, { relleno: cam.includes(n) ? 'marcador' : 'panel', color: cam.includes(n) ? 'marcadorTinta' : 'tinta', grosor: 2, alfa: ar }); else g.caja(x - rr, y - rr, 2 * rr, 2 * rr, { relleno: col(n.p), radio: 2, alfa: ar }); if (!est && W > 690 && n.corte && n.n < 2 && hechos < PRIM + 0.5) g.texto(`${EJE[n.corte.e]} > ${num(n.corte.z)}?`, x + (n.u > 0.7 ? -12 : 12), y - 4, { alin: n.u > 0.7 ? 'right' : 'left', tam: 14, peso: 600, alfa: ar * tramo(listo(n), 0.3, 0.8), halo: true }); }
      const q = tramo(f(3), 0.85, 1) * ar; if (!est) { g.texto(`${HOJAS.length} pieces`, xp, yp + ha + 46, { tam: 22, peso: 700, alfa: q }); g.texto(`with new plants: ${num(100 * SOLO, 0)}%`, xp, yp + ha + 76, { tam: 16, alfa: q }); }
    }
    // Lo que se puede tocar
    if ((f(0) === 1 && f(1) === 0) || (f(2) === 1 && f(4) === 0 && (f(3) === 0 || f(3) === 1))) { const z = est ? 24 : 22; PTS.forEach((p, i) => g.zona(limitar(X(p.x) - z / 2, 0, W), Y(p.y) - z / 2, z, z, 'cambios', (c) => (c.includes(i) ? c.filter((q) => q !== i) : [...c, i]), { redonda: true, etiqueta: `Plant with water ${num(p.x)} and sun ${num(p.y)}: ${p.c ? 'flowers' : 'does not flower'}` })); }
    if (f(1) === 1 && f(2) === 0) {
      const m = d.mio, cx = m.e === 'x' ? m.z : CX.reduce((a, b) => (b.g < a.g ? b : a)).z, cy = m.e === 'y' ? m.z : CY.reduce((a, b) => (b.g < a.g ? b : a)).z;
      const o = (e) => ({ color: m.e === e ? 'd4' : 'lineaFuerte', grosor: 3, raya: [7, 6] }); g.linea(X(cx), Y(0), X(cx), Y(1), o('x')); g.linea(X(0), Y(cy), X(1), Y(cy), o('y'));
      const t = `your cut: ${num(m.g)}`, w = g.ancho(t, { tam: 15, peso: 700 }) + 16; g.caja(X(0) + 6, Y(1) + 6, w, 26, { relleno: 'd4', radio: 4 }); g.texto(t, X(0) + 14, Y(1) + 19, { tam: 15, peso: 700, color: 'panel' });
      const z = (q) => +limitar(q, 0.04, 0.96).toFixed(3);
      g.circulo(X(cx), Y(0) - 16, 6, { relleno: 'd4' }); g.asa(X(cx), Y(0) - 16, 'corte', (px) => ({ e: 'x', z: z((px - x0) / L) }), { eje: 'x', r: 12, etiqueta: `Water cut at ${num(cx)}` });
      g.circulo(X(1) - 16, Y(cy), 6, { relleno: 'd4' }); g.asa(X(1) - 16, Y(cy), 'corte', (_, py) => ({ e: 'y', z: z(1 - (py - y0) / L) }), { eje: 'y', r: 12, etiqueta: `Sun cut at ${num(cy)}` });
    }
    if ((f(3) === 1 && f(4) === 0) || f(4) === 1) {
      const [a, b] = d.planta, si = f(4) === 1 ? d.votos > d.n / 2 : d.camino.at(-1).p > 0.5; g.circulo(X(a), Y(b), 8, { relleno: col(+si), color: 'tinta', grosor: 2.5 });
      g.asa(X(a), Y(b), 'planta', (px, py) => [(px - x0) / L, 1 - (py - y0) / L].map((q) => +limitar(q, 0.01, 0.99).toFixed(3)), { r: 15, etiqueta: `New plant, with water ${num(a)} and sun ${num(b)}: ${si ? 'will flower' : 'will not flower'}` });
      if (f(4) === 1) { const y = est ? yp + 88 : yp + 214, w = wp - (est ? 0 : 58), k = d.votos / d.n; g.texto(est ? `New plant: ${d.votos} of ${d.n} vote that it flowers` : 'Your plant: the trees\' votes', xp, y, { tam: est ? 13 : 14, color: est ? 'tinta' : 'suave', peso: est ? 600 : 450 }); g.caja(xp, y + 14, w * k, 18, { relleno: 'd5', radio: 2 }); g.caja(xp + w * k, y + 14, w * (1 - k), 18, { relleno: 'd1', radio: 2 }); if (!est) { g.texto(`yes, it flowers: ${d.votos}`, xp, y + 48, { tam: 15, peso: 600 }); g.texto(`no: ${d.n - d.votos}`, xp + w, y + 48, { alin: 'right', tam: 15, peso: 600 }); } }
    }
    if (bos > 0) [['One tree', SOLO, 'lineaFuerte'], [`${d.n} trees`, d.ac, 'd5']].forEach(([t, z, c], i) => {
      const y = yp + (est ? 14 : 60) + i * (est ? 44 : 76), xb = est ? xp + 92 : xp, w = (est ? wp - 92 : wp) - 58, q = tramo(f(4), 0.35 + i * 0.2, 0.7 + i * 0.3); if (i === 0 && !est) g.texto('Accuracy with new plants', xp, y - 58, { tam: 14, color: 'suave', alfa: bos });
      g.texto(t, xp, est ? y : y - 24, { tam: 16, peso: 600, alfa: bos }); g.caja(xb, y - 11, z * w * q, 22, { relleno: c, radio: 3, alfa: bos }); g.texto(`${num(100 * z, 0)}%`, xb + z * w * q + 8, y, { tam: 16, peso: 700, alfa: q });
    });
  },
};
