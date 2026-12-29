import { num, tramo, turno, limitar, mezcla, azar } from '../nucleo/lienzo.js';

// Factorización de matrices entrenada de verdad con descenso de gradiente. 0 es un hueco.
const GENTE = ['Ana', 'Luis', 'Marta', 'Iván', 'Sara'], PELIS = ['Spies', 'Robots', 'Vows', 'Mail', 'Trip'];
const NOTAS = [[5, 4, 1, 0, 3], [4, 0, 1, 1, 0], [1, 0, 5, 4, 3], [1, 1, 0, 5, 3], [5, 5, 0, 2, 4]];
const F = 5, C = 5, VUELTAS = 400, PASO = 0.03, FRENO = 0.1, r = azar(4);
const nuevo = () => [...Array(5)].map(() => [0.5 + r(), 0.5 + r()]), INICIO = { P: nuevo(), Q: nuevo() };
const pred = ({ P, Q }, i, j) => P[i][0] * Q[j][0] + P[i][1] * Q[j][1];
const entrenar = (notas, ini) => {
  const con = notas.flatMap((f, i) => f.flatMap((n, j) => (n ? [[i, j, n]] : []))), fotos = [ini], error = (m) => Math.sqrt(con.reduce((s, [i, j, n]) => s + (n - pred(m, i, j)) ** 2, 0) / con.length);
  for (let k = 0; k < VUELTAS; k++) {
    const m = { P: fotos[k].P.map((x) => [...x]), Q: fotos[k].Q.map((x) => [...x]) };
    for (const [i, j, n] of con) { const e = n - pred(m, i, j); for (const d of [0, 1]) { const p = m.P[i][d], q = m.Q[j][d]; m.P[i][d] += PASO * (e * q - FRENO * p); m.Q[j][d] += PASO * (e * p - FRENO * q); } }
    fotos.push(m);
  }
  return { fotos, errores: fotos.map(error), n: con.length };
};
const ponen = (notas, i, j, n) => notas.map((f, a) => f.map((x, b) => (a === i && b === j ? n : x)));

export default {
  titulo: 'Filling in the gaps',
  entradilla: 'How a recommender guesses the rating you would give to something you have not seen.',
  descripcion: 'A table of people by films with gaps. Each person and each film is given two numbers, whose product predicts the rating. The known ratings correct those numbers, and at the end the gap with the best prediction is recommended.',
  controles: [{ id: 'p', etiqueta: 'Recommend to', tipo: 'opciones', valor: '1', opciones: GENTE.map((n, i) => [String(i), n]) }, { id: 'notas', tipo: 'libre', valor: NOTAS }, { id: 'ini', tipo: 'libre', valor: INICIO }, { id: 'peli', tipo: 'libre', valor: null }],
  reto: { texto: 'Get "Trip" recommended to Luis with a 3 or more, without touching any of his ratings.', bien: 'Luis has not changed anything. The others\' ratings have moved the films\' numbers, and his prediction comes from multiplying them by his own. That is why it is called collaborative filtering.',
    solucion: { p: '1', notas: ponen(ponen(NOTAS, 0, 4, 5), 4, 1, 1) }, paso: 5, logrado: (v, d) => d.i === 1 && v.notas[1].join() === NOTAS[1].join() && d.hu[0] === 4 && pred(d.fin, 1, 4) >= 2.995 },
  preparar({ p, notas, ini, peli }) {
    const i = +p, E = entrenar(notas, ini), fin = E.fotos[VUELTAS], hu = PELIS.map((_, j) => j).filter((j) => !notas[i][j]).sort((a, b) => pred(fin, i, b) - pred(fin, i, a));
    const j = peli !== null && notas[i][peli] ? peli : Math.max(0, notas[i].findIndex((n) => n));
    return { i, hu, j, notas, ini, ...E, fin, nota: notas[i][j], a: ini.P[i], b: ini.Q[j], z: pred(ini, i, j) };
  },
  pasos: (v, d) => {
    const q = GENTE[d.i], huecos = F * C - d.n, e = d.nota - d.z, h = d.hu[0], mejor = h === undefined ? 0 : pred(d.fin, d.i, h), nadie = h !== undefined && d.notas.every((f) => !f[h]), E0 = d.errores[0], E1 = d.errores[VUELTAS];
    return [
      { titulo: 'A table full of gaps', dur: 2.4, texto: `Five people have rated some films from 1 to 5. There are ${d.n === 1 ? '1 rating' : `${d.n} ratings`} and ${huecos === 1 ? '1 gap' : `${huecos} gaps`}. In a real service, almost everything is gaps.`, pista: 'Tap a cell to change the rating or leave it empty.' },
      { titulo: 'Two numbers for each one', dur: 2.6, texto: 'Each person and each film is given two numbers, random at first. They are vectors: they will end up holding their tastes and their style. With two numbers, each one is a point on a plane.', pista: 'Tap a point on the plane to see whose it is.' },
      { titulo: 'The product predicts the rating', dur: 3, texto: `They are multiplied in pairs and added up. For ${q} and "${PELIS[d.j]}" it gives ${num(d.z, 1)}${d.nota ? `, and the real rating is ${d.nota}. ${Math.abs(e) < 0.05 ? 'There is almost no error, so that rating hardly moves the four numbers.' : `The error, ${num(e, 1)}, says which way to move the four numbers.`}` : `. ${q} has not rated anything, so there is nothing to compare with.`}`, pista: 'Drag the two vectors to match the rating, or tap another rating in the row.' },
      { titulo: 'It is corrected with all the ratings', dur: 6, texto: `This is repeated ${VUELTAS} times with the known ratings and the typical error ${E1 < E0 ? 'falls' : 'goes'} from ${num(E0, 2)} to ${num(E1, 2)}. ${huecos ? 'The gaps fill themselves in, because they use the same numbers.' : 'There are no gaps left to fill.'}`, pista: 'Change a rating and see which predictions move.' },
      { titulo: 'The best gap is recommended', dur: 2.4, texto: h === undefined ? `${q} has already rated all the films, so there is nothing to recommend. Delete one of the ratings and see what the model predicts.`
        : d.hu.length === C ? `${q} has not rated anything, and the two numbers are still as they were at the start. "${PELIS[h]}" comes out, with a ${num(mejor, 1)}, but that result says nothing about the person's tastes. It is the problem with new people.`
        : `${d.hu.length > 1 ? `Of what ${q} has not seen, the best is` : `The only one ${q} has not seen is`} "${PELIS[h]}", with a predicted ${num(mejor, 1)}${mejor < 3 ? ', so it is not worth recommending' : ''}. ${nadie ? 'But nobody has rated it, so its numbers are pure chance.' : 'Nobody has said what each film is about. With so few ratings it is only a toy: it would not know what to say to a new person, without ratings.'}`, pista: 'Change other people\'s ratings and see how the recommendation changes.' },
    ];
  },
  alto: (W) => (W < 560 ? 492 : 395),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, xn = 2, wn = est ? 46 : 62, wv = est ? 29 : 40, x0 = wn + 2 * wv + (est ? 6 : 14), lp = est ? 146 : Math.min(224, W * 0.29), cw = mezcla(Math.min((W - x0 - 2) / C, 110), (W - x0 - 2 - (est ? 0 : lp + 26)) / C, tramo(f(1), 0, 0.3)), ch = est ? 40 : 44, y0 = est ? 82 : 88, hv = est ? 27 : 30, { notas } = d;
    const s = f(3) ** 1.6 * VUELTAS, k = Math.floor(s), m = d.fotos[k], p1 = f(1), e = f(2), foco = tramo(e, 0, 0.15) * (1 - tramo(f(3), 0, 0.05)), rec = tramo(f(4), 0, 0.3), t = est ? 13 : 16, paso = [0, 1, 2, 3, 4].find((q) => f(q) === 1 && f(q + 1) === 0);
    PELIS.forEach((n, j) => g.texto(n, x0 + (j + 0.5) * cw, mezcla(y0 - 14, 10, tramo(f(1), 0, 0.3)), { alin: 'center', tam: est ? 12 : 15, peso: 600, alfa: turno(f(0), j, C) }));
    GENTE.forEach((n, i) => { g.texto(n, xn, y0 + (i + 0.5) * ch, { tam: est ? 13 : 15, peso: 600, alfa: turno(f(0), i, F) * (1 - 0.6 * Math.max(foco, rec) * (i !== d.i)) }); if (paso === 2 || paso === 4) g.zona(0, y0 + i * ch + 2, wn - 4, ch - 4, 'p', String(i), { puesto: i === d.i, etiqueta: `Choose ${n}` }); });
    // Vectores
    const val = (z, x, y, w, h, a, marca) => { if (a <= 0) return; g.caja(x + 1, y + 1, w - 2, h - 2, { relleno: 'd2', alfaRelleno: 0.08 + 0.5 * Math.min(1, Math.abs(z) / 2.4), color: marca > 0.5 ? 'tinta' : 'd2', grosor: marca > 0.5 ? 2.5 : 1, radio: 4, alfa: a }); g.texto(num(z, 1), x + w / 2, y + h / 2, { alin: 'center', tam: t, peso: 600, alfa: a }); };
    for (let i = 0; i < F; i++) for (const q of [0, 1]) val(m.P[i][q], wn + q * wv, y0 + i * ch + (ch - hv) / 2, wv, hv, turno(p1, i, 2 * F) * (1 - 0.55 * Math.max(foco, rec) * (i !== d.i)), i === d.i ? foco : 0);
    for (let j = 0; j < C; j++) for (const q of [0, 1]) val(m.Q[j][q], x0 + j * cw + (cw - Math.min(cw, 60)) / 2, 22 + q * hv, Math.min(cw, 60), hv, turno(p1, F + j, 2 * F) * (1 - 0.55 * foco * (j !== d.j)), j === d.j ? foco : 0);
    // Tabla
    for (let i = 0; i < F; i++) for (let j = 0; j < C; j++) {
      const n = notas[i][j], x = x0 + j * cw, y = y0 + i * ch, a = turno(f(0), i + j, F + C - 1, 0.6), sel = i === d.i && j === d.j, gana = i === d.i && j === d.hu[0] && rec > 0, ap = 1 - 0.65 * Math.max(foco * !sel, rec * (i !== d.i)), z = pred(m, i, j);
      g.caja(x + 2, y + 2, cw - 4, ch - 4, { relleno: n ? 'd1' : 'panel', alfaRelleno: n ? 0.1 + 0.12 * n : 1, color: n ? 'd1' : 'lineaFuerte', raya: n ? [] : [4, 4], grosor: 1.5, radio: 4, alfa: a * ap });
      if (n) g.texto(String(n), x + cw / 2, y + ch / 2, { alin: 'center', tam: est ? 17 : 19, peso: 700, alfa: a * ap });
      else {
        const v = tramo(f(3), 0.05, 0.3);
        if (v > 0) { g.caja(x + 2, y + 2, cw - 4, ch - 4, { relleno: gana ? 'marcador' : 'd5', alfaRelleno: gana ? 1 : 0.08 + 0.1 * limitar(z, 0, 5), color: gana ? 'marcadorTinta' : 'd5', grosor: gana ? 2.5 : 1.5, radio: 4, alfa: v * ap }); g.texto(num(z, 1), x + cw / 2, y + ch / 2, { alin: 'center', tam: est ? 15 : 17, peso: 600, color: gana ? 'marcadorTinta' : 'tinta', alfa: v * ap }); }
      }
      if (sel && foco > 0) g.caja(x + 1, y + 1, cw - 2, ch - 2, { color: 'tinta', grosor: 3, radio: 5, alfa: foco });
      const quien = `${GENTE[i]} and "${PELIS[j]}": ${n ? `rating ${n}` : 'gap'}`;
      if (paso === 0 || paso > 2) g.zona(x + 2, y + 2, cw - 4, ch - 4, 'notas', (o) => { const c = ponen(o, i, j, (o[i][j] + 1) % 6); return c.flat().some((z) => z) ? c : o; }, { etiqueta: `${quien}. Change`, nota: paso > 2 ? (n ? `Rating ${n}; the model calculates ${num(z, 1)}.` : `Gap. The model predicts ${num(z, 1)}.`) : undefined });
      else if (paso === 2 && i === d.i && n) g.zona(x + 2, y + 2, cw - 4, ch - 4, 'peli', j, { puesto: j === d.j, etiqueta: quien });
    }
    // Plano: cada persona es un círculo y cada película, un cuadrado
    const px0 = est ? 2 : W - lp - 2, py0 = est ? y0 + F * ch + 30 : y0, ea = lp / 3.3, PX = (v) => [limitar(px0 + (v[0] + 0.35) * ea, px0 + 7, px0 + lp - 7), limitar(py0 + lp - (v[1] + 0.35) * ea, py0 + 7, py0 + lp - 7)], pa = est ? tramo(p1, 0, 0.3) : tramo(p1, 0.25, 0.45);
    if (pa > 0) {
      const O = PX([0, 0]); g.caja(px0, py0, lp, lp, { relleno: 'panel', color: 'linea', grosor: 1.5, radio: 4, alfa: pa });
      g.linea(px0 + 4, O[1], px0 + lp - 4, O[1], { color: 'linea', grosor: 1.5, alfa: pa }); g.linea(O[0], py0 + 4, O[0], py0 + lp - 4, { color: 'linea', grosor: 1.5, alfa: pa });
      const ly = est ? py0 - 13 : py0 - 14, l2 = px0 + (est ? 78 : 88); g.circulo(px0 + 7, ly, 5.5, { relleno: 'd2', alfa: pa }); g.texto('people', px0 + 17, ly, { tam: 13, color: 'suave', alfa: pa }); g.caja(l2 + 6, ly - 5, 10, 10, { relleno: 'fondo', color: 'd2', grosor: 2.5, radio: 2, alfa: pa }); g.texto('films', l2 + 22, ly, { tam: 13, color: 'suave', alfa: pa });
      const jf = foco > 0 ? d.j : rec > 0 ? d.hu[0] : undefined, fo = Math.max(foco, rec);
      const uno = (lado, q, esPeli) => {
        const v = m[lado][q], [x, y] = PX(v), es = esPeli ? q === jf : q === d.i, a = turno(p1, q + (esPeli ? F : 0), 2 * F) * pa * (es ? 1 : 1 - 0.65 * fo);
        if (k > 0) { const c = []; for (let u = 0; u <= k; u += u < 40 ? 2 : 20) c.push(PX(d.fotos[u][lado][q])); c.push([x, y]); g.camino(c, { color: 'd2', grosor: 1.5, alfa: 0.35 * a }); }
        if (es && fo > 0) g.flecha(...O, x, y, { color: 'd2', grosor: 3, alfa: fo, punzon: 5 });
        if (esPeli) g.caja(x - 6, y - 6, 12, 12, { relleno: 'fondo', color: 'd2', grosor: 2.5, radio: 2, alfa: a }); else g.circulo(x, y, 6.5, { relleno: 'd2', color: 'fondo', grosor: 1.5, alfa: a });
        if (paso !== undefined && paso !== 2) g.nota(x - 12, y - 12, 24, 24, `${esPeli ? `"${PELIS[q]}"` : GENTE[q]}: ${num(v[0], 1)} and ${num(v[1], 1)}`);
        return [x, y];
      };
      const pe = PELIS.map((_, j) => uno('Q', j, true)), ge = GENTE.map((_, i) => uno('P', i, false));
      if (fo > 0) {
        const A = ge[d.i], B = pe[jf], pon = (T, [x, y], sube) => { const w = g.ancho(T, { tam: 13, peso: 600 }) / 2 + 3; g.texto(T, limitar(x, px0 + w, px0 + lp - w), limitar(y + ((sube ? -1 : 1) * mezcla(20, 26, foco)), py0 + 9, py0 + lp - 9), { alin: 'center', tam: 13, peso: 600, halo: true, alfa: fo }); };
        const borde = B && Math.max(A[1], B[1]) > py0 + lp - 35 && Math.abs(A[1] - B[1]) < 20, arriba = !borde && (!B || A[1] <= B[1]); pon(GENTE[d.i], A, arriba); if (B) pon(PELIS[jf], B, !arriba);
        if (paso === 2) [['P', d.i, A, GENTE[d.i]], ['Q', d.j, B, `"${PELIS[d.j]}"`]].forEach(([lado, q, [x, y], n]) => g.asa(x, y, 'ini', (a, b) => ({ ...d.ini, [lado]: d.ini[lado].map((o, u) => (u === q ? [+limitar((a - px0) / ea - 0.35, 0, 2.8).toFixed(2), +limitar((py0 + lp - b) / ea - 0.35, 0, 2.8).toFixed(2)] : o)) }), { r: 12, paso: 6, etiqueta: `Vector of ${n}: ${num(d.ini[lado][q][0], 1)} and ${num(d.ini[lado][q][1], 1)}` }));
      }
    }
    // Cuentas: debajo de la tabla o, en pantallas estrechas, a la derecha del plano
    const xc = est ? lp + 18 : x0, yp = est ? py0 + 8 : y0 + F * ch + 32, h1 = tramo(e, 0.25, 0.55) * (1 - tramo(f(3), 0, 0.05)), h2 = tramo(e, 0.65, 0.95) * (1 - tramo(f(3), 0, 0.05));
    if (h1 > 0) {
      const A = `${num(d.a[0], 1)} × ${num(d.b[0], 1)}`, B = `${num(d.a[1], 1)} × ${num(d.b[1], 1)}`, R = num(d.z, 1), er = num(d.nota - d.z, 1);
      if (est) { [A, `+ ${B}`, `= ${R}`].forEach((z, i) => g.texto(z, xc, yp + i * 25, { tam: 17, peso: 600, alfa: h1 })); (d.nota ? [`Real rating: ${d.nota}`, `Error: ${er}`] : ['No real rating']).forEach((z, i) => g.texto(z, xc, yp + 88 + i * 25, { tam: 15, color: 'suave', alfa: h2 })); }
      else { g.texto(`${A} + ${B} = ${R}`, xc, yp, { tam: 18, peso: 600, alfa: h1 }); g.texto(d.nota ? `Real rating: ${d.nota}. Error: ${er}` : 'No real rating to compare with', xc, yp + 26, { tam: 16, color: 'suave', alfa: h2 }); }
    }
    if (f(3) > 0) {
      const a = tramo(f(3), 0.05, 0.15), w = est ? W - xc - 6 : 5 * cw - 128, xb = est ? xc : x0 + 124, yb = est ? yp + 116 : yp + 28, al = est ? 56 : 36, M = Math.max(...d.errores) || 1;
      g.texto(`Round ${k}`, xc, yp, { tam: 16, peso: 600, alfa: a }); g.texto(`Error ${num(d.errores[k], 2)}`, xc, yp + 24, { tam: 16, peso: 600, alfa: a });
      const ps = []; for (let q = 0; q <= 60; q++) { const u = (q / 60) ** 2 * s; ps.push([xb + (u / VUELTAS) * w, yb - 2 - (mezcla(d.errores[Math.floor(u)], d.errores[Math.min(VUELTAS, Math.floor(u) + 1)], u % 1) / M) * al]); }
      g.linea(xb, yb, xb + w, yb, { color: 'lineaFuerte', alfa: a }); g.camino(ps, { color: 'd4', grosor: 3, alfa: a });
    }
  },
};
