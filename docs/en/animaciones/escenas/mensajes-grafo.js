import { num, tramo, turno, limitar, mezcla } from '../nucleo/lienzo.js';

// Dos grupos de amigos unidos por una sola amistad. Cada persona empieza con su nota (0 a 10) al cine de terror.
const NOM = [...'ABCDEFGHIJ'], INI = [9, 10, 4, 8, 7, 3, 0, 2, 1, 5], N = 10;
const POS = [[0, 0.36], [0.17, 0], [0.09, 0.92], [0.4, 0.14], [0.36, 0.78], [0.61, 0.78], [0.63, 0.2], [0.84, 1], [0.85, 0], [1, 0.5]];
const POS_EST = [[0, 0.16], [0.4, 0], [0.14, 0.42], [1, 0.06], [0.78, 0.42], [0.62, 0.62], [0.1, 0.7], [1, 0.78], [0.1, 1], [0.66, 1]];
const LADOS = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [5, 6], [5, 7], [6, 8], [7, 9], [8, 9]];
// Amistades que se pueden añadir, y en qué punto de la línea va su botón para que no choque con otro.
const NUEVAS = [[0, 3], [3, 6], [5, 8], [5, 9], [6, 7]], TODAS = [...LADOS, ...NUEVAS], VUELTAS = 40, SITIO = { '5,8': 0.62, '5,9': 0.62, '6,7': 0.38 }, SITIO_EST = { '3,6': 0.35, '5,8': 0.6, '5,9': 0.6, '6,7': 0.42 };
const clave = (l) => l.join(), abanico = (x) => Math.max(...x) - Math.min(...x);
const lista = (v) => v.map((i) => NOM[i]).join(', ').replace(/, (\S+)$/, ' and $1');

export default {
  titulo: 'Messages in a graph',
  entradilla: 'How a network learns from data that is connected to other data.',
  descripcion: 'Ten people linked by friendships. In each round, each one mixes their number with the average of their neighbours. After two rounds they receive information from their neighbours\' neighbours, and after many they all end up almost the same.',
  controles: [{ id: 'n', etiqueta: 'Person we follow', tipo: 'opciones', valor: '4', opciones: NOM.map((x, i) => [String(i), x]) }, { id: 'notas', tipo: 'libre', valor: INI }, { id: 'lados', tipo: 'libre', valor: LADOS.map(clave) }],
  reto: { texto: 'Without changing E\'s neighbours, get something from all the other people to reach E in the second round.', bien: 'In each round the information moves along a single friendship. I and J were three steps away from E, and now they are neighbours of one of E\'s neighbours. What counts is the distance within the graph.',
    solucion: { n: '4', lados: [...LADOS, [5, 8], [5, 9]].map(clave) }, paso: 4, logrado: (v, d) => d.i === 4 && d.v.join() === '2,3,5' && d.dos.length === 6 },
  preparar({ n, notas, lados }) {
    const i = +n, L = TODAS.filter((l) => lados.includes(clave(l))), VEC = NOM.map((_, k) => L.filter((l) => l.includes(k)).map(([a, b]) => (a === k ? b : a)).sort((a, b) => a - b));
    const media = (x, k) => (VEC[k].length ? VEC[k].reduce((s, j) => s + x[j], 0) / VEC[k].length : x[k]), E = [notas];
    for (let k = 0; k < VUELTAS; k++) E.push(E[k].map((z, j) => 0.5 * z + 0.5 * media(E[k], j)));
    const dos = [...new Set(VEC[i].flatMap((j) => VEC[j]))].filter((j) => j !== i && !VEC[i].includes(j)).sort((a, b) => a - b);
    // Grupos sin conexión entre sí
    const g = NOM.map((_, k) => k); for (let k = 0; k < N; k++) for (const [a, b] of L) g[a] = g[b] = Math.min(g[a], g[b]);
    return { i, L, lados, VEC, E, notas, v: VEC[i], dos, m: media(notas, i), grupos: new Set(g).size };
  },
  pasos: (v, d) => {
    const x = d.E[0], n = NOM[d.i], solo = !d.v.length, fin = abanico(d.E[VUELTAS]);
    return [
      { titulo: 'Each node only knows its own data', dur: 2.4, texto: 'Ten people and their friendships. The number is the rating each one gives to horror films. We want the network to use who each person is connected to as well.', pista: 'Tap a person to change their rating.' },
      { titulo: 'The neighbours send their data', dur: 2.6, texto: solo ? `${n} has no friendships, so ${n} receives no messages. Link them to someone or choose another person.` : `${n} receives a message from ${d.v.length > 1 ? `each neighbour: ${lista(d.v)}. The average is taken, which gives ${num(d.m, 1)}` : `the only neighbour, ${lista(d.v)}. The average is that same number, ${num(d.m, 1)}`}. With the average it makes no difference how many neighbours there are or in what order they arrive.`, pista: 'Tap a friendship to add or remove it, or another person to follow them.' },
      { titulo: 'What arrives is mixed with what was there', dur: 2.6, texto: `${solo ? `Nothing reaches ${n}, who stays at ${x[d.i]}. Everyone who does have friendships keeps` : `${n} keeps half of the old number and half of what arrives, and goes from ${x[d.i]} to ${num(d.E[1][d.i], 1)}. Everyone does it at once`}${solo ? ' half of their own number and half of what they receive' : ''}. In a real network, the weights of that mixture are learned.`, pista: 'Change friendships and see what number is left.' },
      { titulo: 'In the second round it comes from further away', dur: 3, texto: `${solo ? `${n} still receives nothing, however many rounds there are.` : `${n} asks the neighbours again, and they had already mixed in what their own neighbours had. ${d.dos.length ? `That way something arrives from ${lista(d.dos)} without knowing them.` : 'There is nobody two steps away here.'}`} Each round extends the reach by one step.`, pista: 'Add or remove friendships and see who it reaches.' },
      { titulo: 'With too many rounds, everyone is the same', dur: 5, texto: `After ${VUELTAS} rounds, the distance between the highest and the lowest rating goes from ${num(abanico(x), 0)} to ${num(fin, 1)}. ${d.grupos > 1 ? 'There are groups with no friendships between them, and each one evens out on its own.' : fin > 1.5 ? 'With so few friendships they take longer, but they keep getting closer until they cannot be told apart.' : 'If everyone says almost the same thing, they can no longer be told apart.'} That is why these networks usually have few layers.`, pista: 'Remove or add friendships: it changes how fast they even out.' },
    ];
  },
  alto: (W) => (W < 560 ? 480 : 370),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, R = est ? 19 : 23, aw = est ? W - 2 * R - 40 : Math.min(W * (W < 730 ? 0.55 : 0.6), 480), ah = est ? 290 : H - 2 * R - 16, P = (est ? POS_EST : POS).map(([a, b]) => [R + 20 + a * aw, R + 6 + b * ah]), { E } = d;
    const s = f(4) > 0 ? 2 + f(4) ** 1.5 * (VUELTAS - 2) : f(3) > 0 ? 1 + tramo(f(3), 0.55, 0.85) : tramo(f(2), 0.45, 0.85), k = Math.min(VUELTAS - 1, Math.floor(s)), x = E[k].map((z, i) => mezcla(z, E[k + 1][i], s - k));
    const foco = tramo(f(1), 0, 0.15) * (1 - tramo(f(4), 0, 0.1)), lejos = tramo(f(3), 0, 0.3) * (1 - tramo(f(4), 0, 0.1)), paso = [0, 1, 2, 3, 4].find((q) => f(q) === 1 && f(q + 1) === 0), tocar = paso > 0;
    TODAS.forEach((l, i) => {
      const [a, b] = l, hay = d.lados.includes(clave(l)), A = P[a], B = P[b];
      if (hay) {
        const uno = a === d.i || b === d.i, dos = !uno && [a, b].some((j) => d.v.includes(j)) && [a, b].some((j) => d.dos.includes(j)), q = turno(f(0), Math.min(i, 11), LADOS.length, 0.7);
        g.linea(...A, mezcla(A[0], B[0], q), mezcla(A[1], B[1], q), { color: 'lineaFuerte', grosor: 2, alfa: 0.7 });
        const r = uno ? foco : dos ? lejos : 0; if (r > 0) g.linea(...A, ...B, { color: uno ? 'd2' : 'd3', grosor: 4, alfa: r });
      } else if (tocar) g.linea(...A, ...B, { color: 'lineaFuerte', grosor: 1.5, raya: [2, 7], alfa: 0.8 });
      if (tocar) {
        // Botón en el centro de cada amistad: más para poner, menos para quitar
        const u = (est ? SITIO_EST : SITIO)[clave(l)] ?? 0.5, x0 = mezcla(A[0], B[0], u), y0 = mezcla(A[1], B[1], u), z = est ? 24 : 28;
        g.circulo(x0, y0, 8, { relleno: 'fondo', color: 'lineaFuerte', grosor: 1.5 }); g.linea(x0 - 3.5, y0, x0 + 3.5, y0, { color: 'suave', grosor: 2 }); if (!hay) g.linea(x0, y0 - 3.5, x0, y0 + 3.5, { color: 'suave', grosor: 2 });
        g.zona(x0 - z / 2, y0 - z / 2, z, z, 'lados', (o) => (o.includes(clave(l)) ? o.filter((q) => q !== clave(l)) : [...o, clave(l)]), { redonda: true, puesto: hay, etiqueta: `Friendship between ${NOM[a]} and ${NOM[b]}: ${hay ? 'in place' : 'not there'}` });
      }
    });
    // Mensajes que viajan por las amistades: hacia la persona elegida y, en la mezcla, todos a la vez
    const viaje = (q, de, a, c, r = 8) => { if (q > 0 && q < 1) g.circulo(mezcla(P[de][0], P[a][0], q), mezcla(P[de][1], P[a][1], q), r, { relleno: c, color: 'fondo', grosor: 2 }); };
    d.v.forEach((j) => viaje(tramo(f(1), 0.2, 0.75), j, d.i, 'd2'));
    if (f(3) === 0) d.L.forEach(([a, b]) => { viaje(tramo(f(2), 0.05, 0.5), a, b, 'd2', 6); viaje(tramo(f(2), 0.05, 0.5), b, a, 'd2', 6); });
    if (f(3) > 0) { d.dos.forEach((j) => d.VEC[j].filter((m) => d.v.includes(m)).forEach((m) => viaje(tramo(f(3), 0.05, 0.35), j, m, 'd3'))); d.v.forEach((j) => viaje(tramo(f(3), 0.35, 0.65), j, d.i, 'd2')); }
    P.forEach(([px, py], i) => {
      const e = turno(f(0), i, N, 0.7), uno = d.v.includes(i), dos = d.dos.includes(i), ap = foco * (i === d.i || uno ? 0 : dos ? 1 - lejos : 1), a = e * (1 - 0.6 * ap);
      g.circulo(px, py, R, { relleno: 'panel', alfa: e }); g.circulo(px, py, R, { relleno: 'd1', alfaRelleno: 0.08 + 0.62 * (x[i] / 10), color: 'd1', grosor: 2, alfa: a });
      if (foco > 0 && i === d.i) g.circulo(px, py, R + 3, { color: 'tinta', grosor: 3.5, alfa: foco });
      else if (foco > 0 && (uno || dos)) g.circulo(px, py, R + 1, { color: uno ? 'd2' : 'd3', grosor: 3, alfa: uno ? foco : lejos });
      g.texto(num(x[i], s === 0 ? 0 : 1), px, py, { alin: 'center', tam: est ? 15 : 17, peso: 700, alfa: a });
      const izq = est ? [0, 2, 6, 8].includes(i) : i < 5 && i !== 4, arriba = (est ? POS_EST : POS)[i][1] < 0.3; g.texto(NOM[i], px + (izq ? -1 : 1) * (R + (est ? 10 : 13)), py + (i === 4 && !est ? 12 : arriba ? -6 : 6), { alin: 'center', tam: 14, halo: true, peso: 600, color: 'suave', alfa: a });
      const Z = [px - R, py - R, 2 * R, 2 * R];
      if (paso === 0) g.zona(...Z, 'notas', (o) => o.map((z, j) => (j === i ? (z + 1) % 11 : z)), { redonda: true, etiqueta: `Rating of ${NOM[i]}: ${d.notas[i]}. Raise it by one`, nota: `${NOM[i]} gives it ${d.notas[i]}. Each tap adds one, and after 10 it goes back to 0.` });
      else if (paso < 4) g.zona(...Z, 'n', String(i), { redonda: true, puesto: i === d.i, etiqueta: `Follow ${NOM[i]}, who has ${num(x[i], 1)}` });
    });
    // Panel de cuentas
    const X0 = est ? 4 : aw + 2 * R + 58, y0 = est ? 366 : 40, x1 = d.notas, n = NOM[d.i], fuera = 1 - tramo(f(3), 0, 0.15), cabe = (t) => Math.min(18, (18 * (W - X0 - 2)) / g.ancho(t, { tam: 18, peso: 600 }));
    if (f(1) > 0 && fuera > 0) {
      const q = tramo(f(1), 0.7, 0.95) * fuera, q2 = tramo(f(2), 0, 0.3) * fuera, q3 = tramo(f(2), 0.45, 0.8) * fuera, y1 = y0 + (est ? 60 : 78);
      const t = d.v.length > 1 ? `(${d.v.map((j) => x1[j]).join(' + ')}) / ${d.v.length} = ${num(d.m, 1)}` : d.v.length ? `${x1[d.v[0]]} / 1 = ${num(d.m, 1)}` : 'Nothing arrives';
      g.texto('Average of the neighbours', X0, y0, { tam: 14, color: 'suave', alfa: q }); g.texto(t, X0, y0 + 26, { tam: cabe(t), peso: 600, alfa: q });
      g.texto(d.v.length ? `Half ${n}, half the average` : `${n} stays the same`, X0, y1, { tam: 14, color: 'suave', alfa: q2 });
      g.texto(d.v.length ? `${x1[d.i]} / 2 + ${num(d.m, 1)} / 2 = ${num(E[1][d.i], 1)}` : num(E[1][d.i], 1), X0, y1 + 26, { tam: 18, peso: 600, alfa: q3 });
      if (!est) {
        // La mezcla a la vista: mitad propia y mitad recibida
        const yb = y1 + 62, w = Math.min(180, W - X0 - 8), a = x1[d.i] / 20, b = d.m / 20; g.caja(X0, yb, w, 18, { relleno: 'panel', color: 'linea', grosor: 1, radio: 3, alfa: q2 }); g.caja(X0, yb, a * w, 18, { relleno: 'd1', alfaRelleno: 0.7, radio: 3, alfa: q2 }); g.caja(X0 + a * w, yb, b * w * tramo(f(2), 0.3, 0.7), 18, { relleno: 'd2', alfaRelleno: 0.7, radio: 3, alfa: q2 });
        g.texto('0', X0, yb + 32, { tam: 13, color: 'suave', alfa: q2 }); g.texto('10', X0 + w, yb + 32, { alin: 'right', tam: 13, color: 'suave', alfa: q2 });
      }
    }
    if (f(3) > 0 && f(4) < 0.1) {
      const q = tramo(f(3), 0.1, 0.3) * (1 - tramo(f(4), 0, 0.1)), nadie = NOM.map((_, j) => j).filter((j) => j !== d.i && !d.v.includes(j) && !d.dos.includes(j));
      [['d2', 'One step away', d.v], ['d3', 'Two steps away', d.dos], ['lineaFuerte', 'Not yet', nadie]].forEach(([c, t, v], i) => { const y = y0 + i * (est ? 32 : 64); g.circulo(X0 + 9, y, 8, { color: c, grosor: 3, alfa: q }); g.texto(t, X0 + 26, y, { tam: 15, peso: 600, alfa: q }); g.texto(v.map((j) => NOM[j]).join(', ') || 'nobody', est ? X0 + 130 : X0 + 26, est ? y : y + 24, { tam: 16, color: 'suave', alfa: q }); });
    }
    if (f(4) > 0) {
      // Una línea por persona: se ve cómo se juntan
      const q = tramo(f(4), 0.05, 0.15), xg = X0 + 22, w = Math.min(230, W - xg - 40), h = est ? 72 : 190, yb = y0 + (est ? 88 : 232), Y = (z) => yb - (z / 10) * h;
      g.texto(`Round ${Math.round(s)}`, X0, y0 - (est ? 8 : 10), { tam: 18, peso: 700, alfa: q }); g.texto('Each person\'s rating', est ? X0 + 100 : X0, est ? y0 - 8 : y0 + 16, { tam: est ? 13 : 14, color: 'suave', alfa: q });
      g.linea(xg, yb, xg + w, yb, { color: 'lineaFuerte', grosor: 1.5, alfa: q }); g.texto('0', xg - 8, yb, { alin: 'right', tam: 13, color: 'suave', alfa: q }); g.texto('10', xg - 8, Y(10), { alin: 'right', tam: 13, color: 'suave', alfa: q });
      const en = (t, i) => { const u = Math.min(VUELTAS - 1, Math.floor(t)); return mezcla(E[u][i], E[u + 1][i], t - u); }, xf = xg + (s / VUELTAS) * w;
      NOM.forEach((_, i) => { const ps = []; for (let t = 0; t < s; t += 0.5) ps.push([xg + (t / VUELTAS) * w, Y(en(t, i))]); ps.push([xf, Y(x[i])]); g.camino(ps, { color: 'd1', grosor: 2, alfa: 0.55 * q }); });
      const hi = Y(Math.max(...x)), lo = Y(Math.min(...x)); g.linea(xf + 5, hi, xf + 5, Math.max(lo, hi + 2), { color: 'd4', grosor: 4, alfa: q }); g.texto(num(abanico(x), 1), xf + 12, (hi + lo) / 2, { tam: 16, peso: 700, color: 'd4', alfa: q });
    }
  },
};
