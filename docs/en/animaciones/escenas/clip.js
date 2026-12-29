import { num, tramo, turno, softmax, punto, azar, normal, mezcla, limitar } from '../nucleo/lienzo.js';

// CLIP en miniatura: cuatro imágenes y cuatro textos, cada uno con un vector de 4 números que se entrena
// de verdad con la pérdida contrastiva. La «imagen nueva» es una variación del vector del barco.
const TEXTOS = ['a sun', 'a boat', 'a house', 'a tree'], COSAS = ['of the sun', 'of the boat', 'of the house', 'of the tree'], N = 4, D = 4, VUELTAS = 120, TEMP = 0.2, r = azar(8), BIEN = [0, 1, 2, 3];
const uni = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const I0 = TEXTOS.map(() => uni([...Array(D)].map(() => normal(r)))), T0 = TEXTOS.map(() => uni([...Array(D)].map(() => normal(r))));
const ruido = (z) => [...Array(D)].map(() => 0.28 * normal(z)), RUIDO = BIEN.map((i) => ruido(i === 1 ? r : azar(30 + i)));
// par[i] es el texto que acompaña a la imagen i. Con cada juego de parejas se entrena desde el principio.
const hechos = {}, entrenar = (par) => (hechos[par] ??= (() => {
  let I = I0, T = T0; const fotos = [], perdidas = [], matriz = () => I.map((a) => T.map((b) => punto(a, b)));
  for (let k = 0; ; k++) {
    const S = matriz(), pf = S.map((f) => softmax(f, TEMP)), pc = T.map((_, j) => softmax(S.map((f) => f[j]), TEMP));
    fotos.push(S); perdidas.push(-par.reduce((s, j, i) => s + Math.log(pf[i][j]) + Math.log(pc[j][i]), 0) / (2 * N));
    if (k === VUELTAS) return { I, T, fotos, perdidas };
    const G = S.map((f, i) => f.map((_, j) => pf[i][j] + pc[j][i] - 2 * (j === par[i])));
    const I2 = I.map((v, i) => uni(v.map((x, d) => x - 0.05 * G[i].reduce((s, z, j) => s + z * T[j][d], 0))));
    T = T.map((v, j) => uni(v.map((x, d) => x - 0.05 * I.reduce((s, z, i) => s + G[i][j] * z[d], 0)))); I = I2;
  }
})());
const emparejar = (par, i, j) => { const q = par.indexOf(j), r = [...par]; r[q] = par[i]; r[i] = j; return r; };

const icono = (g, i, x, y, l, a = 1, otro) => {
  g.caja(x, y, l, l, { relleno: 'panel', color: 'd1', grosor: 2, alfa: a });
  const m = (u, v) => [x + (u * l) / 40, y + (v * l) / 40], e = { color: 'tinta', grosor: 2, alfa: a };
  if (i === 0) { g.circulo(...m(20, 20), l * (otro ? 0.22 : 0.17), { relleno: 'marcador', color: 'marcadorTinta', grosor: 1.5, alfa: a }); const c = otro ? 12 : 8; for (let k = 0; k < c; k++) { const t = (k * 2 * Math.PI) / c; g.linea(...m(20 + (otro ? 11 : 10) * Math.cos(t), 20 + (otro ? 11 : 10) * Math.sin(t)), ...m(20 + (otro ? 16 : 14) * Math.cos(t), 20 + (otro ? 16 : 14) * Math.sin(t)), e); } }
  if (i === 1) { g.camino([m(7, 25), m(33, 25), m(28, 32), m(12, 32)], { cerrar: true, relleno: 'd2', ...e }); g.linea(...m(20, 25), ...m(20, 7), e); g.camino(otro ? [m(18, 9), m(18, 22), m(8, 22)] : [m(22, 9), m(22, 22), m(32, 22)], { cerrar: true, relleno: 'panel2', ...e }); if (otro) g.camino([m(22, 12), m(22, 22), m(30, 22)], { cerrar: true, relleno: 'panel2', ...e }); }
  if (i === 2) { if (otro) g.caja(...m(25, 7), l * 0.1, l * 0.2, { relleno: 'panel2', radio: 0, ...e }); g.caja(...m(otro ? 8 : 11, 19), l * (otro ? 0.6 : 0.45), l * 0.35, { relleno: 'panel2', radio: 0, ...e }); g.camino(otro ? [m(5, 19), m(20, 9), m(35, 19)] : [m(8, 19), m(20, 8), m(32, 19)], { cerrar: true, relleno: 'd4', ...e }); if (otro) g.caja(...m(17, 24), l * 0.15, l * 0.225, { relleno: 'd3', radio: 0, ...e }); }
  if (i === 3) { g.linea(...m(20, 34), ...m(20, 22), { ...e, grosor: 3.5 }); if (otro) for (const [y, z] of [[27, 11], [20, 9], [14, 7]]) g.camino([m(20 - z, y), m(20, y - 10), m(20 + z, y)], { cerrar: true, relleno: 'd5', ...e }); else g.circulo(...m(20, 16), l * 0.21, { relleno: 'd5', ...e }); }
};

export default {
  titulo: 'Images and text in the same space',
  entradilla: 'How a model like CLIP learns to relate photos and words.',
  descripcion: 'Four images and four sentences are turned into vectors. A table compares them all with one another and, with training, the high similarities end up on the diagonal. Then a new image is classified.',
  controles: [{ id: 'par', tipo: 'libre', valor: BIEN }, { id: 'nueva', tipo: 'libre', valor: 1 }, { id: 'frases', tipo: 'libre', valor: [1, 1, 1, 1] }],
  reto: {
    texto: 'Get the model to say that the new boat is a house, without taking away any of its sentences.',
    bien: 'With the descriptions swapped, it has learned the mistake as confidently as it learned the right answer before. What it knows comes only from the pairs it is given.',
    solucion: { par: [0, 2, 1, 3], nueva: 1, frases: [1, 1, 1, 1] }, paso: 5, logrado: (v, d) => v.nueva === 1 && v.frases.every(Boolean) && d.gana === 2,
  },
  preparar({ par, nueva, frases }) {
    const e = entrenar(par), x = uni(e.I[nueva].map((z, d) => z + RUIDO[nueva][d])), s = e.T.map((t) => punto(x, t)), si = BIEN.filter((j) => frases[j]), q = softmax(si.map((j) => s[j]), TEMP);
    const P = BIEN.map((j) => (frases[j] ? q[si.indexOf(j)] : 0)), cambiadas = BIEN.filter((i) => par[i] !== i), fallos = e.fotos[0].filter((f, i) => Math.max(...f) > f[par[i]]).length;
    return { ...e, s, P, gana: P.indexOf(Math.max(...P)), cambiadas, fallos };
  },
  pasos: (v, d) => {
    const mal = d.cambiadas.length > 0, j = v.par[v.nueva], cien = `${num(100 * d.P[d.gana], 0)}%`, gana = `"a photo of ${TEXTOS[d.gana]}", with ${cien}`;
    return [
      { titulo: 'It starts from pairs', dur: 2, texto: `The material is images with their description, taken from the web: hundreds of millions. Nobody has sorted them into categories by hand.${mal ? ` Here ${d.cambiadas.length} descriptions are swapped.` : ''}`, pista: 'Drag a description to another image to mismatch the pair.' },
      { titulo: 'Two models, one shared space', dur: 2.2, texto: 'One model turns each image into a vector and another does the same with each text. The two vectors have the same size, so they can be compared.' },
      { titulo: 'They are all compared with one another', dur: 2.6, texto: `Each cell is the similarity between an image and a text. Before training, the numbers say nothing: ${d.fallos ? `of the 4 images, ${d.fallos} ${d.fallos === 1 ? 'looks' : 'look'} more like a sentence that is not its own.` : 'if any is right, it is by chance.'}` },
      { titulo: mal ? 'Training means lighting up the pairs' : 'Training means lighting up the diagonal', dur: 6, texto: `The similarity of each ${mal ? 'supposedly right' : 'right'} pair is raised and that of all the others is lowered. The other sentences in the batch act as false answers, without having to prepare any.`, pista: 'Tap a cell to make that the right pair: the model is trained again.' },
      { titulo: 'Classifying without having been trained for it', dur: 3, texto: `A new drawing arrives. It is compared with ${v.frases.every(Boolean) ? 'several sentences' : 'the sentences that are left'} and the most similar one wins: ${gana}. ${!v.frases[j] ? 'The one it learned for this image is not there, but the model shares out 100% among the ones there are.' : d.gana !== j ? `It is wrong: it learned "${TEXTOS[j]}", but this drawing does not look much like the ones it saw.` : d.gana !== v.nueva ? 'It repeats the mistake in the pairs it was trained with.' : 'To have other categories, you only need to write other sentences.'}`, pista: 'Tap a sentence to remove it or put it back, or choose another drawing.' },
    ];
  },
  alto: (W) => (W < 560 ? 450 : 380),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, l = est ? 46 : 58, sale = 1 - tramo(f(4), 0, 0.15);
    if (sale > 0) {
      // Al pasar a la tabla, las imágenes se quedan en filas y los textos van a las columnas
      const q = tramo(f(2), 0, 0.35), lado = est ? 56 : 66, x0 = est ? 62 : W * 0.2, y0 = est ? 84 : 72, pares = 1 - q, wF = est ? 94 : 130, xt = est ? W - 98 : W * 0.62;
      const xi = (est ? 6 : W * 0.2) * pares + (x0 - l - 12) * q, yi = (i) => (12 + i * (est ? 92 : 90)) * pares + (y0 + i * lado + (lado - l) / 2 - 2) * q;
      for (let i = 0; i < N; i++) {
        const j = v.par[i], a = turno(f(0), i, N) * sale, y = yi(i), falsa = j !== i, tx = xt * pares + (x0 + j * lado) * q, ty = (y + l / 2) * pares + (y0 - 24) * q, pv = turno(f(1), i, N) * pares * sale;
        if (q < 1) g.linea(xi + l + 6, y + l / 2, mezcla(xi + l + 6, xt - 6, turno(f(0), i, N)), y + l / 2, { color: falsa ? 'mal' : 'lineaFuerte', grosor: 3, raya: falsa ? [7, 6] : [], alfa: a * (1 - pv) * pares });
        icono(g, i, xi, y, l, a);
        if (q < 1) g.ficha(TEXTOS[j], tx, ty - 18, wF * pares + (lado - 4) * q, 36, { alfa: a * (1 - q), peso: 600, tam: est ? 14 : 16, color: falsa ? 'mal' : 'linea' });
        if (q > 0) g.parrafo(TEXTOS[i], x0 + i * lado + lado / 2 - 2, y0 - 32, 40, { alin: 'center', tam: est ? 13 : 14, peso: 600, alfa: q * sale, interlinea: 16 });
        // El asa va en el borde de la ficha para no tapar el texto
        if (f(0) === 1 && f(1) === 0) g.asa(xt, y + l / 2, 'par', (_, py) => emparejar(v.par, limitar(Math.round((py - 12 - l / 2) / (est ? 92 : 90)), 0, 3), j), { eje: 'y', r: 12, paso: est ? 92 : 90, etiqueta: `"${TEXTOS[j]}", next to the image ${COSAS[i]}` });
        if (pv > 0) {
          const c = est ? 13 : 20, v0 = xi + l + (est ? 8 : 18), v1 = tx - 4 * c - (est ? 8 : 18);
          for (const [vx, vec, que] of [[v0, I0[i], `Vector of the image ${COSAS[i]}`], [v1, T0[j], `Vector of the text "${TEXTOS[j]}"`]]) {
            vec.forEach((z, k) => { g.caja(vx + k * c, y + l / 2 - 13, c - 2, 26, { relleno: 'panel', color: 'linea', grosor: 1, radio: 2, alfa: pv }); g.caja(vx + k * c, y + l / 2 - 13, c - 2, 26, { relleno: z < 0 ? 'd4' : 'd1', alfaRelleno: 0.1 + 0.9 * Math.abs(z), radio: 2, alfa: pv }); });
            if (f(1) === 1 && f(2) === 0) g.nota(vx - 2, y + l / 2 - 17, 4 * c + 2, 34, `${que}: ${vec.map((z) => num(z)).join('; ')}. Blue, positive; red, negative.`);
          }
        }
      }
      if (q >= 1) {
        const t = tramo(f(3), 0, 1) * VUELTAS, k = Math.min(VUELTAS - 1, Math.floor(t)), M = d.fotos[k].map((fl, i) => fl.map((z, j) => z + (d.fotos[k + 1][i][j] - z) * (t - k)));
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const a = turno(tramo(f(2), 0.35, 1), i * N + j, 16) * sale, x = x0 + j * lado, y = y0 + i * lado, z = M[i][j], buena = v.par[i] === j, m = buena && f(3) > 0;
          g.caja(x, y, lado - 4, lado - 4, { relleno: 'panel', alfa: a });
          g.caja(x, y, lado - 4, lado - 4, { relleno: z < 0 ? 'd4' : 'd5', alfaRelleno: Math.abs(z) * (z < 0 ? 0.28 : 0.65), color: m ? (i === j ? 'tinta' : 'mal') : 'linea', grosor: m ? 3 : 1, alfa: a });
          g.texto(num(z), x + lado / 2 - 2, y + lado / 2 - 2, { alin: 'center', peso: buena && f(3) > 0 ? 700 : 500, tam: est ? 14 : 15, alfa: a });
          if (f(3) === 1) g.zona(x, y, lado - 4, lado - 4, 'par', emparejar(v.par, i, j), { puesto: buena, etiqueta: `Image ${COSAS[i]} with "${TEXTOS[j]}": ${num(z)}`, nota: `${buena ? 'Right pair' : 'False answer'}: it has gone from ${num(d.fotos[0][i][j])} to ${num(z)}` });
        }
        // Con qué frase se quedaría ahora cada imagen
        if (!est) {
          const a = tramo(f(2), 0.8, 1) * sale, xe = x0 + N * lado + 14; g.texto('It looks most like', xe, y0 - 24, { tam: 13, color: 'suave', alfa: a });
          M.forEach((fl, i) => { const j = fl.indexOf(Math.max(...fl)), ok = v.par[i] === j; g.caja(xe, y0 + i * lado + lado / 2 - 19, 92, 34, { relleno: ok ? 'bien' : 'mal', alfaRelleno: 0.12, color: ok ? 'bien' : 'mal', grosor: 1.5, alfa: a }); g.texto(TEXTOS[j], xe + 46, y0 + i * lado + lado / 2 - 2, { alin: 'center', peso: 600, tam: 14, alfa: a }); });
        }
        if (f(3) > 0) {
          // La pérdida contrastiva baja a medida que las parejas se distinguen
          const xp = est ? x0 : x0 + N * lado + 146, wp = est ? N * lado - 4 : W - xp - 14, yp = est ? y0 + N * lado + 34 : y0 + 60, hp = est ? 44 : 150, m = Math.max(...d.perdidas), P = (z, i) => [xp + (i / VUELTAS) * wp, yp + hp * (1 - z / m)], pz = mezcla(d.perdidas[k], d.perdidas[k + 1], t - k);
          g.texto(`Round ${Math.round(t)} of ${VUELTAS}`, xp, est ? yp - 20 : y0 + 6, { tam: 14, peso: 600, alfa: sale }); g.texto(`Loss ${num(pz)}`, est ? xp + wp : xp, est ? yp - 20 : y0 + 30, { alin: est ? 'right' : 'left', tam: 14, color: 'suave', alfa: sale });
          const ps = [...d.perdidas.slice(0, k + 1).map(P), P(pz, t)]; g.camino([[xp, yp + hp], ...ps, [ps.at(-1)[0], yp + hp]], { cerrar: true, relleno: 'd4', alfaRelleno: 0.12, alfa: sale }); g.camino(ps, { color: 'd4', grosor: 3, alfa: sale });
          g.linea(xp, yp + hp, xp + wp, yp + hp, { color: 'lineaFuerte', alfa: sale }); g.circulo(...ps.at(-1), 5, { relleno: 'd4', color: 'fondo', alfa: sale });
        }
      }
    }
    const p = tramo(f(4), 0.15, 0.35);
    if (p > 0) {
      const L = est ? 96 : 150, xt = est ? 4 : W * 0.36, y0 = est ? 156 : 60, wB = W - xt - 8, yI = est ? 6 : 52, c = 34, xL = est ? 4 : 20;
      icono(g, v.nueva, xL, yI, L, p, true);
      const xs = est ? xL + L + 18 : xL, ys = est ? yI + 30 : yI + L + 42;
      g.texto('New drawing', est ? xs : 20 + L / 2, est ? yI + 12 : yI + L + 18, { alin: est ? 'left' : 'center', tam: 14, color: 'suave', alfa: p });
      BIEN.forEach((i) => { const x = xs + i * (c + (est ? 6 : 5)); icono(g, i, x, ys, c, p * (i === v.nueva ? 1 : 0.6), true); if (i === v.nueva) g.caja(x - 3, ys - 3, c + 6, c + 6, { color: 'tinta', grosor: 2.5, alfa: p }); if (f(4) === 1) g.zona(x, ys, c, c, 'nueva', i, { puesto: i === v.nueva, etiqueta: `Classify another drawing ${COSAS[i]}` }); });
      TEXTOS.forEach((s, i) => {
        const y = y0 + i * 66, a = turno(tramo(f(4), 0.3, 0.9), i, N), si = v.frases[i], gana = i === d.gana ? tramo(f(4), 0.85, 1) : 0, st = `a photo of ${s}`, an = g.ancho(st, { tam: 16, peso: 600 });
        if (gana > 0) g.caja(xt, y - 14, an + 12, 28, { relleno: 'marcador', radio: 4, alfa: gana }); else g.caja(xt, y - 14, an + 12, 28, { relleno: si ? 'panel' : 'fondo', color: 'lineaFuerte', raya: si ? [] : [4, 4], grosor: 1, radio: 4, alfa: p });
        g.texto(st, xt + 6, y, { tam: 16, peso: 600, alfa: p * (si ? 1 : 0.6), color: gana > 0.5 ? 'marcadorTinta' : 'tinta' });
        g.caja(xt, y + 20, (wB - 56) * d.P[i] * a, 16, { relleno: 'd5', radio: 3 });
        g.texto(si ? `${num(100 * d.P[i], 0)}%` : 'removed', xt + (wB - 56) * d.P[i] * a + (si ? 8 : 0), y + 28, { tam: 14, peso: 600, alfa: a, color: si ? 'tinta' : 'suave' });
        if (f(4) === 1) g.zona(xt, y - 16, an + 12, 32, 'frases', (l) => (l[i] && l.reduce((z, w) => z + w, 0) < 2 ? l : l.map((z, k) => (k === i ? 1 - z : z))), { puesto: !!si, etiqueta: `Sentence "${st}"`, nota: `Similarity to the drawing: ${num(d.s[i])}` });
      });
    }
  },
};
