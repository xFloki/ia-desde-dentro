import { num, tramo, turno, mezcla, azar, normal } from '../nucleo/lienzo.js';

// k-medias de verdad sobre 75 puntos en tres montones, dos de ellos cercanos.
const r = azar(5), MONTES = [[0.2, 0.3, 26], [0.34, 0.74, 24], [0.8, 0.48, 25]], PTS = MONTES.flatMap(([x, y, n]) => [...Array(n)].map(() => [x + 0.062 * normal(r), y + 0.075 * normal(r)].map((z) => Math.min(0.97, Math.max(0.03, z)))));
const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, COL = ['d1', 'd5', 'd2', 'd3', 'd4'];
const correr = (C) => {
  const h = [];
  for (let k = 0; k < 40; k++) {
    const g = PTS.map((p) => C.reduce((m, c, i) => (d2(p, c) < d2(p, C[m]) ? i : m), 0)), s = PTS.reduce((a, p, i) => a + d2(p, C[g[i]]), 0);
    const N = C.map((c, i) => { const q = PTS.filter((_, j) => g[j] === i); return q.length ? [0, 1].map((e) => q.reduce((a, p) => a + p[e], 0) / q.length) : c; });
    h.push({ C, N, g, s }); if (N.every((c, i) => d2(c, C[i]) < 1e-12)) break; C = N;
  }
  return h;
};
const sorteo = (k, s) => { const q = azar(s), i = new Set(); while (i.size < k) i.add(Math.floor(q() * PTS.length)); return [...i].map((j) => PTS[j]); };
const INI = { 2: sorteo(2, 3), 3: [[0.12, 0.88], [0.3, 0.6], [0.55, 0.2]], 4: sorteo(4, 11), 5: sorteo(5, 8) };
const JUNTOS = [[0.72, 0.36], [0.9, 0.62], [0.27, 0.5]], MALO = correr(JUNTOS), BUENO = correr(INI[3]);

/** Zona del plano más cercana a cada centro: se recorta el cuadrado por la mitad de camino con cada uno de los otros. */
const territorio = (C, j) => C.reduce((P, c, i) => {
  if (i === j || d2(c, C[j]) < 1e-9) return P;
  const lado = (p) => d2(p, c) - d2(p, C[j]);
  return P.flatMap((p, k) => { const q = P[(k + 1) % P.length], a = lado(p), b = lado(q), x = a / (a - b), corte = [p[0] + (q[0] - p[0]) * x, p[1] + (q[1] - p[1]) * x]; return [...(a >= 0 ? [p] : []), ...(a >= 0 !== b >= 0 ? [corte] : [])]; });
}, [[0, 0], [1, 0], [1, 1], [0, 1]]);

export default {
  titulo: 'Agrupar con k-medias',
  entradilla: 'Cómo encuentra grupos un ordenador cuando nadie le ha dicho cuáles son.',
  descripcion: 'Puntos sin etiquetar. Se colocan centros al azar, cada punto elige el más cercano, cada centro se mueve a la media de los suyos y se repite hasta que nada cambia. Con un mal comienzo, se queda atascado en un reparto peor.',
  controles: [{ id: 'k', etiqueta: 'Número de grupos', tipo: 'opciones', valor: '3', opciones: ['2', '3', '4', '5'].map((x) => [x, x]) }, { id: 'centros', tipo: 'libre', valor: null }],
  reto: { texto: 'Con tres grupos, mueve los comienzos hasta que el resultado se quede atascado en una suma mayor de 2,5.', bien: 'Dos centros se han repartido un montón y el tercero carga con dos. Moverse un poco ya no mejora nada, así que ahí se queda.', solucion: { k: '3', centros: JUNTOS }, paso: 4, logrado: (v, d) => d.k === 3 && d.fin > 2.5 },
  preparar: ({ k, centros }) => { const ini = centros?.length === +k ? centros : INI[k], h = correr(ini); return { ini, k: +k, h, fin: h.at(-1).s }; },
  pasos: (v, d) => [
    { titulo: 'Puntos sin etiquetas', dur: 2, texto: `Son ${PTS.length} puntos, por ejemplo clientes según cuánto compran y cada cuánto. Nadie ha dicho qué grupos hay. A simple vista se ven tres.` },
    { titulo: 'Se colocan centros al azar', dur: 2, texto: `Hay que decidir de antemano cuántos grupos se buscan. Aquí son ${d.k}, y sus centros empiezan en cualquier sitio. El color del fondo marca qué centro queda más cerca.`, pista: 'Arrastra los centros y mira cómo cambia el reparto.' },
    { titulo: 'Cada punto elige y cada centro se mueve', dur: 4, texto: 'Cada punto se apunta al centro más cercano. Después cada centro va a la media de los suyos. Al moverse, algunos puntos quedan más cerca de otro.' },
    { titulo: 'Se repite hasta que nada cambia', dur: Math.min(8, 1.5 + d.h.length), texto: `En ${d.h.length} vueltas ningún punto cambia de grupo. La suma de distancias al cuadrado, que mide lo apretados que están, baja de ${num(d.h[0].s)} a ${num(d.fin)}. ${d.k === 3 ? 'Prueba con otro número de grupos.' : d.k < 3 ? 'Dos montones han tenido que compartir centro.' : 'Con más centros suele bajar más, aunque se haya partido un montón por la mitad.'}`, pista: 'Arrastra los comienzos: el recorrido se recalcula entero.' },
    { titulo: 'Un mal comienzo se atasca', dur: 5, texto: `Mismos puntos y tres centros, pero dos empiezan en el mismo montón. También se detiene, con ${num(MALO.at(-1).s)} en vez de ${num(BUENO.at(-1).s)}, y nada le avisa de que hay algo mejor. Por eso se prueba con varios comienzos y se elige el de menor suma.` },
  ],
  alto: (W) => (W < 560 ? 440 : 390),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, w = est ? W - 4 : Math.min(W * 0.66, 520), h = est ? 270 : H - 24, X = (p) => 2 + p[0] * w, Y = (p) => 10 + (1 - p[1]) * h, malo = f(4) > 0, S = malo ? MALO : d.h;
    g.caja(2, 10, w, h, { relleno: 'panel', color: 'linea', grosor: 1.5, radio: 4 });
    // Tiempo en vueltas: la parte entera es la vuelta y la decimal, primero elegir y luego mover.
    const t = malo ? Math.min(S.length - 1e-6, tramo(f(4), 0.12, 0.9) * S.length) : f(3) > 0 ? Math.min(S.length - 1e-6, 1 + f(3) * 1.04 * (S.length - 1))  : Math.min(f(2), 0.99999), k = Math.min(S.length - 1, Math.floor(t)), q = t - k, E = S[k], ant = S[k - 1];
    const mov = f(2) >= 1 || q > 0 ? tramo(q, 0.55, 0.95) : 0, eleg = f(2) > 0, C = E.C.map((c, i) => [mezcla(c[0], E.N[i][0], mov), mezcla(c[1], E.N[i][1], mov)]), hc = f(1) * (malo ? tramo(f(4), 0.02, 0.1) : 1);
    if (hc > 0) C.forEach((_, j) => { const P = territorio(C, j); if (P.length > 2) g.camino(P.map((p) => [X(p), Y(p)]), { cerrar: true, relleno: COL[j], alfaRelleno: 0.13, color: 'panel', grosor: 3, alfa: turno(f(1), j, C.length, 0.3) * hc }); });
    PTS.forEach((p, i) => {
      const e = turno(f(0), i, PTS.length, 0.95), a = eleg ? tramo(q, 0.05 + 0.3 * (i / PTS.length), 0.15 + 0.3 * (i / PTS.length)) : 0, c0 = ant && !(malo && k === 0) ? COL[ant.g[i]] : 'lineaFuerte', c1 = COL[E.g[i]], c = a > 0.5 || (malo && k > 0 && a > 0.5) ? c1 : c0;
      if (eleg && q < 0.97 && a > 0) { const z = C[E.g[i]]; g.linea(X(p), Y(p), X(z), Y(z), { color: c1, grosor: 1, alfa: 0.35 * a * (1 - tramo(q, 0.8, 0.97)) }); }
      g.circulo(X(p), Y(p), est ? 4.5 : 5.5, { relleno: c, alfa: e * 0.9 });
      if (ant && ant.g[i] !== E.g[i] && a > 0 && q < 0.5) g.circulo(X(p), Y(p), 10, { color: 'tinta', grosor: 2, alfa: Math.sin(Math.PI * a) });
    });
    // Rastro y centros
    for (let j = 0; j < C.length; j++) {
      const ca = turno(f(1), j, C.length, 0.3) * hc; if (ca <= 0) continue;
      const ras = [...S.slice(0, k + 1).map((s) => s.C[j]), C[j]]; g.camino(ras.map((p) => [X(p), Y(p)]), { color: 'tinta', grosor: 2, raya: [4, 4], alfa: 0.6 * hc });
      const [x, y] = [X(C[j]), Y(C[j])], R = est ? 10 : 12; g.caja(x - R, y - R, 2 * R, 2 * R, { relleno: COL[j], color: 'tinta', grosor: 3, radio: 4, alfa: ca }); g.texto('+', x, y - 1, { alin: 'center', tam: 18, peso: 700, color: 'fondo', alfa: ca });
    }
    // Los comienzos se pueden arrastrar
    if (f(1) === 1 && !malo && (f(2) === 0 || f(3) === 1)) d.ini.forEach((c, j) => {
      if (f(3) === 1) g.caja(X(c) - 6, Y(c) - 6, 12, 12, { color: COL[j], relleno: 'panel', grosor: 3, radio: 3 });
      g.asa(X(c), Y(c), 'centros', (x, y) => d.ini.map((z, i) => (i === j ? [Math.min(1, Math.max(0, (x - 2) / w)), Math.min(1, Math.max(0, 1 - (y - 10) / h))] : z)), { r: f(3) === 1 ? 13 : 21, etiqueta: `Comienzo del centro ${j + 1}` });
    });
    // Panel
    if (f(2) > 0) {
      const xp = est ? 6 : w + 34, y0 = est ? h + 38 : 24, pw = est ? W * 0.5 : W - xp - 14, a = tramo(f(2), 0.1, 0.3), yb = est ? y0 + 92 : y0 + 210, hh = est ? 58 : 130, M = Math.max(d.h[0].s, malo ? MALO[0].s : 0), n = Math.max(d.h.length, malo ? MALO.length : 0) - 1 || 1;
      g.texto(`Vuelta ${k + 1}`, xp, y0, { tam: 20, peso: 700, alfa: a }); g.texto('Distancias al cuadrado', xp, y0 + (est ? 22 : 32), { tam: 14, color: 'suave', alfa: a });
      g.linea(xp, yb, xp + pw, yb, { color: 'lineaFuerte', alfa: a }); const P = (s, i) => [xp + 5 + (i / n) * (pw - 10), yb - (s.s / M) * hh];
      const ps = S.slice(0, k + 1).map(P); g.camino(ps, { color: malo ? 'mal' : 'd4', grosor: 3, alfa: a }); ps.forEach(([x, y]) => g.circulo(x, y, 4.5, { relleno: malo ? 'mal' : 'd4', alfa: a }));
      const yy = est ? y0 + 42 : yb + 40, xx = est ? xp + pw + 22 : xp; g.texto(`Ahora: ${num(E.s)}`, xx, yy, { tam: 17, peso: 600, alfa: a });
      if (malo) { const b = tramo(f(4), 0.85, 1); g.linea(xp, yb - (BUENO.at(-1).s / M) * hh, xp + pw, yb - (BUENO.at(-1).s / M) * hh, { color: 'd5', grosor: 2.5, raya: [6, 5], alfa: b }); g.texto(`Mejor: ${num(BUENO.at(-1).s)}`, xx, yy + 28, { tam: 17, peso: 600, alfa: b }); }
    }
  },
};
