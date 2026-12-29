import { num, tramo, turno, mezcla, azar, coseno, punto, limitar } from '../nucleo/lienzo.js';

// Entrenamiento real en miniatura: cada palabra es un vector de 2 números. Las parejas que aparecen
// juntas en las frases se acercan y las que no, se alejan (pérdida logística, descenso de gradiente).
const GRUPOS = [['cat', 'dog', 'mouse'], ['bread', 'cheese', 'tomato'], ['car', 'motorbike', 'lorry']];
const PALABRAS = GRUPOS.flat(), PASOS = 260, n = PALABRAS.length, MOTO = 7;
// Alguna palabra aparece en contextos de dos grupos: el ratón come queso y el camión reparte pan.
const EXTRA = [['mouse', 'cheese'], ['lorry', 'bread']];
// Con qué frecuencia comparten frase (0 a 1). Varía entre parejas para que no acaben en el mismo punto.
const deSerie = (i, j) => {
  const a = PALABRAS[i], b = PALABRAS[j];
  if (EXTRA.some((e) => e.includes(a) && e.includes(b))) return 0.55;
  const g = GRUPOS.find((x) => x.includes(a) && x.includes(b));
  return g ? [0, 0.93, 0.72, 0.82][g.indexOf(a) + g.indexOf(b)] : 0;
};
// `frases` guarda solo las parejas que se han cambiado: { '4,7': 0.8 }
const clave = (i, j) => `${Math.min(i, j)},${Math.max(i, j)}`, juntas = (F, i, j) => F[clave(i, j)] ?? deSerie(i, j);
const alternar = (i, j) => (F) => { const { [clave(i, j)]: _, ...o } = F, z = juntas(F, i, j) ? 0 : deSerie(i, j) || 0.8; return z === deSerie(i, j) ? o : { ...o, [clave(i, j)]: z }; };
const hechos = new Map();
const entrenar = (F) => {
  const k = JSON.stringify(Object.entries(F).sort());
  if (hechos.has(k)) return hechos.get(k);
  const r = azar(11), J = PALABRAS.map((_, i) => PALABRAS.map((_, j) => juntas(F, i, j)));
  let v = PALABRAS.map(() => [r() * 2.6 - 1.3, r() * 2.6 - 1.3]);
  const rastro = [v];
  for (let t = 0; t < PASOS; t++) {
    const g = v.map(() => [0, 0]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) {
      const y = J[i][j], e = 1 / (1 + Math.exp(-3 * punto(v[i], v[j]))) - y;
      g[i][0] += e * v[j][0] * (y ? 2 : 1); g[i][1] += e * v[j][1] * (y ? 2 : 1);
    }
    v = v.map((p, i) => p.map((x, k) => x - 0.02 * (g[i][k] + 0.4 * x)));
    rastro.push(v);
  }
  if (hechos.size > 40) hechos.clear();
  hechos.set(k, rastro);
  return rastro;
};
const vecinas = (fin, q, i) => PALABRAS.map((p, j) => ({ q: p, j, c: coseno(q, fin[j]) })).filter((x) => x.j !== i).sort((a, b) => b.c - a.c);

export default {
  titulo: 'Embeddings',
  entradilla: 'How words are turned into vectors that hold similarity.',
  descripcion: 'Nine words start at random points on a plane. With training, the ones that appear in the same sentences end up together, and the angle between two vectors measures how similar they are.',
  // La consulta es el número de una palabra o un punto libre del plano.
  controles: [{ id: 'q', tipo: 'libre', valor: 0 }, { id: 'frases', tipo: 'libre', valor: {} }],
  reto: {
    texto: 'Change which words "motorbike" appears with in the sentences until its two nearest neighbours are food.',
    bien: 'It was not enough to put it with food: it also had to be separated from the vehicles. A word\'s vector comes only from the company it keeps in the texts.',
    solucion: { q: MOTO, frases: { '6,7': 0, '7,8': 0, '4,7': 0.8 } }, paso: 5, logrado: (v, d) => vecinas(d.r.at(-1), d.r.at(-1)[MOTO], MOTO).slice(0, 2).every((x) => x.j > 2 && x.j < 6),
  },
  preparar({ q, frases }) {
    const r = entrenar(frases), fin = r.at(-1), libre = Array.isArray(q), vq = libre ? q : fin[q], orden = vecinas(fin, vq, libre ? -1 : q), i = libre ? orden[0].j : q;
    return { r, i, p: PALABRAS[i], libre, vq, orden, nombre: libre ? 'your query' : `"${PALABRAS[i]}"`, antes: coseno(r[0][i], r[0][orden[0].j]) };
  },
  pasos: (v, { p, orden, antes, i, r, libre, nombre }) => [
    { titulo: 'A list does not say what is similar', dur: 1.8, texto: 'In a list, each word is a separate slot. So cat (1) is just as far from dog (2) as from lorry (9). The model has nowhere to get the similarity from.' },
    { titulo: 'Each word receives a random vector', dur: 2.4, texto: `Here it is two numbers, so that they can be drawn on a plane. "${p}" starts at (${r[0][i].map((x) => num(x)).join('; ')}). It does not mean anything yet.` },
    { titulo: 'Training moves them', dur: 7, texto: 'Sentences are read. If two words appear together, their vectors move a little closer; if not, they move apart. Repeated many times, groups appear that nobody has labelled. Here, who appears with whom is written by hand.', pista: 'Tap a word on the map and change which words it shares sentences with.' },
    { titulo: 'The angle measures the similarity', dur: 2.6, texto: `Cosine similarity compares the direction of two vectors: 1 if they point the same way, 0 if they form a right angle, −1 if they are opposite. ${libre ? `The most similar to your query is "${orden[0].q}", with ${num(orden[0].c)}.` : `"${p}" and "${orden[0].q}" have gone from ${num(antes)} to ${num(orden[0].c)}.`}`, pista: 'Tap another word or drag the tip of the arrow over the plane.' },
    { titulo: 'Searching means sorting by similarity', dur: 2.6, texto: `These are the words sorted by how close they are to ${nombre}. A real model uses hundreds or thousands of dimensions, where there is room for much more nuance than on a plane. It is the basis of semantic search engines and of RAG.`, pista: 'Drag the arrow: what matters is where it points, not how long it is.' },
  ],
  alto: (W) => (W < 560 ? 590 : 390),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, L = est ? W - 8 : Math.min(H - 8, W * 0.6), Lh = est ? 340 : H - 8, cx = 4 + L / 2, cy = 4 + Lh / 2, xd = est ? 4 : L + 30, wd = W - xd - 4;
    const max = (k) => Math.max(...[d.r[0], d.r.at(-1)].flat().map((z) => Math.abs(z[k]))), e = Math.min((L / 2 - 66) / max(0), (Lh / 2 - 24) / max(1)), P = (z) => [cx + z[0] * e, cy - z[1] * e];
    const p1 = tramo(f(1), 0, 0.8), t = tramo(f(2), 0, 1) * PASOS, k = Math.min(PASOS - 1, Math.floor(t));
    const pos = (j) => { const a = d.r[k][j], b = d.r[k + 1][j]; return P([mezcla(a[0], b[0], t - k), mezcla(a[1], b[1], t - k)]); };
    g.linea(cx, 8, cx, Lh, { grosor: 1.5, alfa: p1 }); g.linea(8, cy, L, cy, { grosor: 1.5, alfa: p1 });

    // Ángulos: un abanico por palabra, más cerrado cuanto más se parece
    const p3 = tramo(f(3), 0, 0.5), p4 = f(4), cerca = d.orden[0].j, lejos = d.orden.at(-1).j, ang = (z) => Math.atan2(z[1], z[0]), q = P(d.vq);
    if (p3 > 0) {
      const a0 = ang(d.vq), abanico = (j, R, color, alfa) => {
        let da = ang(d.r.at(-1)[j]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
        g.camino([[cx, cy], ...[...Array(25)].map((_, i) => { const u = a0 + (da * p3 * i) / 24; return [cx + R * Math.cos(u), cy - R * Math.sin(u)]; })], { cerrar: true, relleno: color, alfaRelleno: 0.2, color, grosor: 1.5, alfa });
      };
      abanico(lejos, est ? 34 : 42, 'lineaFuerte', 1 - p4); abanico(cerca, est ? 56 : 70, 'd5', 1);
      for (const o of d.orden) { const ver = o.j === cerca || o.j === lejos ? 1 : p4; g.linea(cx, cy, mezcla(cx, pos(o.j)[0], p3), mezcla(cy, pos(o.j)[1], p3), { color: o.c > 0 ? 'd5' : 'lineaFuerte', grosor: o.c > 0 ? 1.5 + 2 * o.c : 1.5, alfa: ver * (o.c > 0 ? 0.75 : 0.45) }); }
    }
    if (f(2) > 0 && f(2) < 1) PALABRAS.forEach((_, j) => g.camino(d.r.slice(Math.max(0, k - 24), k + 1).map((z) => P(z[j])), { color: 'd1', alfa: 0.35, grosor: 2 }));
    // Lazos con las palabras que comparten frase
    const pl = tramo(f(2), 0, 0.1) * (1 - tramo(f(3), 0, 0.2));
    if (pl > 0) PALABRAS.forEach((_, i) => PALABRAS.forEach((_, j) => { const z = i < j && juntas(v.frases, i, j); if (z) { const mia = i === d.i || j === d.i; g.linea(...pos(i), ...pos(j), { color: mia ? 'd2' : 'd1', grosor: mia ? 2.5 : 1.5, alfa: pl * (mia ? 0.7 : 0.28) }); } }));

    const alto = (Lh - 8) / n, lista = (j) => [est ? 28 : W * 0.24, 6 + (j + 0.5) * alto];
    // Cada etiqueta busca un hueco libre junto a su punto, al principio y al final, y viaja de uno a otro.
    const sitio = (vs) => {
      const pts = vs.map(P), puestas = [];
      return PALABRAS.map((z, j) => {
        const w = g.ancho(z, { tam: 14, peso: 600 }), [x, y] = pts[j], fuera = x < cx ? -1 : 1;
        const ops = [[fuera, 0], [0, -1], [0, 1], [-fuera, 0], [fuera, -1], [fuera, 1], [-fuera, -1], [-fuera, 1], [0, -2], [0, 2], [fuera, 2], [fuera, -2]].map(([a, b]) => [a * (b ? w / 2 + 2 : w / 2 + 11), b * 16]);
        const choca = ([a, b]) => Math.abs(x + a - cx) > L / 2 - w / 2 || pts.some((o, i) => i !== j && Math.abs(o[0] - x - a) < w / 2 + 7 && Math.abs(o[1] - y - b) < 14) || puestas.some((r) => Math.abs(r.x - x - a) < (r.w + w) / 2 + 5 && Math.abs(r.y - y - b) < 17);
        const o = ops.find((z) => !choca(z)) ?? ops[0];
        puestas.push({ x: x + o[0], y: y + o[1], w });
        return o;
      });
    };
    const s0 = sitio(d.r[0]), s1 = sitio(d.r.at(-1)), pt = t / PASOS;
    PALABRAS.forEach((s, j) => {
      const a = turno(f(0), j, n), l = lista(j), b = pos(j), x = mezcla(l[0], b[0], p1), y = mezcla(l[1], b[1], p1), w = g.ancho(s, { tam: 14, peso: 600 });
      const lejos = p3 && j === d.i && !d.libre ? 9 * p3 : 0, [ox, oy] = s1[j];  // hueco para el asa
      const tx = x + (Math.abs(ox) > w / 2 + 5 ? Math.sign(ox) * lejos : 0) + mezcla(w / 2 + 10, mezcla(s0[j][0], s1[j][0], pt), p1) - w / 2, ty = y + Math.sign(oy) * lejos + p1 * mezcla(s0[j][1], s1[j][1], pt), elegida = j === d.i && !d.libre && f(2) === 1 || j === d.i && f(2) === 1 && f(3) === 0;
      // En la lista, una casilla encendida por palabra: todas están a la misma distancia
      if (p1 < 1) { const c = Math.min(26, (W - l[0] - (est ? 76 : 180)) / n), xs = l[0] + (est ? 72 : 96), z = a * (1 - tramo(f(1), 0, 0.3)); for (let i = 0; i < n; i++) g.caja(xs + i * c, l[1] - c / 2 + 1, c - 3, c - 3, { relleno: i === j ? 'd1' : 'panel', color: 'linea', grosor: 1, radio: 3, alfa: z }); }
      if (elegida) g.caja(tx - 4, ty - 11, w + 8, 22, { relleno: 'marcador', radio: 4 });
      g.circulo(x, y, elegida ? 7 : 5, { relleno: elegida ? 'd2' : 'd1', color: 'fondo', grosor: 1.5, alfa: a * p1 });
      g.texto(s, tx, ty, { peso: 600, alfa: a, halo: !elegida, color: elegida ? 'marcadorTinta' : 'tinta' });
      if (p1 < 0.5) g.texto(String(j + 1), x, ty, { alin: 'right', color: 'suave', alfa: a * (1 - 2 * p1) });
      if (f(2) === 1 && !elegida) g.zona(limitar(tx - 6, 0, W - w - 12), ty - 14, w + 12, 28, 'q', j, { etiqueta: `Choose "${s}"` });
    });
    // La consulta: su flecha se puede llevar a cualquier dirección y se engancha al pasar por una palabra
    if (p3 > 0) {
      g.flecha(cx, cy, ...q, { color: 'd2', grosor: 3.5, p: p3 });
      if (d.libre) g.circulo(...q, 6, { relleno: 'd2', color: 'fondo', grosor: 2 });
      if (f(3) === 1) g.asa(...q, 'q', (x, y) => {
        const px = [limitar(x, 8, L), limitar(y, 8, Lh)], j = PALABRAS.findIndex((_, j) => Math.hypot(pos(j)[0] - px[0], pos(j)[1] - px[1]) < 7);
        return j >= 0 ? j : Math.hypot(px[0] - cx, px[1] - cy) < 12 ? undefined : [+((px[0] - cx) / e).toFixed(3), +((cy - px[1]) / e).toFixed(3)];
      }, { etiqueta: `Query: ${d.nombre}. The most similar is "${d.orden[0].q}"` });
    }

    // Con quién comparte frases la palabra elegida
    const y0 = est ? 372 : 40, pc = tramo(f(2), 0.9, 1) * (1 - tramo(f(3), 0, 0.15));
    if (f(2) > 0 && f(3) === 0) g.texto(`Round ${Math.round(t)} of ${PASOS}`, xd + (est ? 4 : 0), y0, { color: 'suave', tam: 14 });
    if (pc > 0) {
      g.texto(`"${d.p}" appears in sentences with…`, xd + (est ? 4 : 0), y0 + 30, { tam: 15, peso: 600, alfa: pc });
      const cw = (wd - 12) / 3, ch = est ? 38 : 40;
      PALABRAS.forEach((s, j) => {
        const x = xd + (j % 3) * (cw + 6), y = y0 + 52 + Math.floor(j / 3) * (ch + 8), yo = j === d.i, si = !yo && juntas(v.frases, d.i, j) > 0;
        g.caja(x, y, cw, ch, { relleno: yo ? 'marcador' : si ? 'd1' : 'panel', color: yo ? 'marcadorTinta' : si ? 'd1' : 'lineaFuerte', raya: yo || si ? [] : [4, 4], grosor: 1.5, alfa: pc });
        g.texto(s, x + cw / 2, y + ch / 2, { alin: 'center', tam: 14, peso: 600, color: yo ? 'marcadorTinta' : si ? 'fondo' : 'suave', alfa: pc });
        if (!yo && f(2) === 1) g.zona(x, y, cw, ch, 'frases', alternar(d.i, j), { puesto: si, etiqueta: `"${d.p}" and "${s}" appear together` });
      });
    }

    // Parecidos, a los dos lados del cero
    if (p3 > 0) {
      const x = xd, x0 = x + 70 + (wd - 122) / 2, bw = (wd - 122) / 2, paso = est ? 22 : 35, filas = p4 > 0 ? d.orden : [d.orden[0], d.orden.at(-1)];
      g.texto(`Similarity to ${d.nombre}`, x, y0 - 14, { tam: 14, color: 'suave', alfa: p3 });
      filas.forEach((o, i) => {
        const a = p4 > 0 ? turno(p4, i, filas.length) : p3, yy = y0 + 14 + i * paso, l = bw * Math.abs(o.c) * a;
        g.texto(o.q, x, yy, { tam: 15, peso: i ? 450 : 650, alfa: a });
        g.caja(o.c < 0 ? x0 - l : x0, yy - 7, l, 14, { relleno: o.c < 0 ? 'lineaFuerte' : 'd5', radio: 3 });
        g.texto(num(o.c), x + wd, yy, { alin: 'right', tam: 14, peso: 600, alfa: a });
      });
      g.linea(x0, y0 + 2, x0, y0 + 26 + (mezcla(2, d.orden.length, p4) - 1) * paso, { color: 'tinta', grosor: 1.5, alfa: p3 });
    }
  },
};
