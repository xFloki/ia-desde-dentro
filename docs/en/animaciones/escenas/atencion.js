import { num, tramo, turno, softmax, punto, mezcla, limitar } from '../nucleo/lienzo.js';

// Vectores de juguete, elegidos a mano. Sus tres casillas significan: ser vivo, acción, estado.
// En un modelo real son cientos de números aprendidos y nadie decide qué significan.
const PALABRAS = ['The', 'cat', 'never', 'crossed', 'because', 'it was', 'tired'], RASGOS = ['living', 'action', 'state'];
const Q = [[0.2, 0.1, 0.1], [0.6, 0.6, 1.0], [0.1, 1.5, 0.3], [2.4, 0.3, 0.2], [0.3, 1.6, 0.6], [2.0, 0.2, 0.9], [2.6, 0.2, 0.7]];
const K = [[0.3, 0.1, 0.1], [2.2, 0.3, 0.2], [0.1, 0.4, 0.3], [0.2, 2.1, 0.2], [0.1, 0.3, 0.4], [0.3, 0.6, 1.3], [0.6, 0.1, 1.6]];
const V = [[0.1, 0.0, 0.1], [1.0, 0.1, 0.0], [0.0, 0.2, 0.4], [0.1, 1.0, 0.1], [0.0, 0.2, 0.2], [0.1, 0.3, 0.7], [0.2, 0.0, 1.0]];
const N = PALABRAS.length, RAIZ = Math.sqrt(3), TOPE = 3;
const fila = (i, q = Q[i]) => {
  const s = K.map((k) => punto(q, k) / RAIZ);
  return { s, a: [...softmax(s.slice(0, i + 1)), ...Array(N - i - 1).fill(0)] };
};
/** Qué busca una consulta, según su casilla más alta. */
const busca = (q) => {
  const o = [0, 1, 2].sort((a, b) => q[b] - q[a]), m = q[o[0]], orden = ['first', 'second', 'third'][o[0]], que = ['a living being, someone to refer to', 'an action', 'a state'][o[0]];
  return m < 0.5 ? 'has all three slots low: it is not looking for anything in particular' : m - q[o[1]] < 0.15 ? `cannot decide: its slots "${RASGOS[o[0]]}" and "${RASGOS[o[1]]}" are almost equally high` : `has the ${orden} slot ${m >= 1.5 ? 'very high' : 'higher than the others'}: it is looking for ${o[0] ? que : `a ${que}`}`;
};

export default {
  titulo: 'Attention',
  entradilla: 'How each word decides which other words in the sentence it has to look at.',
  descripcion: 'The query of a word is compared with the keys of the earlier ones, the scores become percentages, and with them the values are mixed. At the end you see the whole attention matrix.',
  controles: [{ id: 'i', etiqueta: 'Word that looks', tipo: 'opciones', valor: '6', opciones: PALABRAS.map((p, i) => [String(i), p]) }, { id: 'q', tipo: 'libre', valor: null }],
  reto: { texto: 'Change the query of "tired" so that it gives more than 60% of its attention to "crossed".', bien: 'The key of "crossed" has a high action slot. When you raise that slot in the query and lower the others, its product pulls ahead and softmax widens the lead.', solucion: { i: '6', q: { i: 6, v: [0.2, 2.8, 0.1] } }, paso: 4, logrado: (v, d) => d.i === 6 && d.a[3] > 0.6 },
  preparar({ i, q }) {
    i = +i;
    const cons = q?.i === i ? q.v : Q[i], { s, a } = fila(i, cons), mezclado = [0, 1, 2].map((c) => V.reduce((t, v, j) => t + a[j] * v[c], 0));
    return { i, cons, s, a, mezclado, orden: a.map((x, j) => [x, j]).sort((x, y) => y[0] - x[0]), matriz: PALABRAS.map((_, k) => (k === i ? a : fila(k).a)) };
  },
  pasos: (v, { i, s, a, orden, cons }) => {
    const [[m1, j1], [m2, j2]] = orden, q = PALABRAS[i];
    return [
      { titulo: 'Each word carries a key', dur: 2, texto: 'The key is a vector that announces what the word offers. Here it has three invented slots (living being, action and state) so that you can follow it by eye.' },
      { titulo: `"${q}" sends out its query`, dur: 2, texto: `The query says what it is looking for. The one of "${q}" ${busca(cons)}.`, pista: 'Tap another word to make it look, or drag its query.' },
      { titulo: 'It is compared with all the keys', dur: 3.6, texto: `They are multiplied slot by slot and added up (dot product), and divided by √3 so that the numbers do not grow with the size of the vector. With "${PALABRAS[j1]}" it gives ${num(s[j1])}. ${i < N - 1 ? 'The words that come later are covered: when text is being generated they do not exist yet.' : ''}`, pista: 'Drag the query and see which scores go up.' },
      { titulo: 'The scores become percentages', dur: 2.6, texto: `The softmax function shares out 100% of the attention and exaggerates the differences. ${i ? `"${PALABRAS[j1]}" takes ${num(100 * m1, 0)}% and "${PALABRAS[j2]}", ${num(100 * m2, 0)}%.` : '"The" is the first word and can only look at itself, so it keeps everything.'}`, pista: 'Drag the query and move the attention from one word to another.' },
      { titulo: 'The values are mixed', dur: 3, texto: `Each word contributes another vector, its value, in proportion to its percentage. ${j1 !== i ? `The result is a version of "${q}" that now carries information about "${PALABRAS[j1]}" inside it.` : i ? `Here the one that weighs most is "${q}" itself, so the result looks mostly like its own value.` : 'Since "The" only looks at itself, the result is its own value.'}`, pista: 'Drag the query and see how the green vector changes.' },
      { titulo: 'All the words do it at once', dur: 3, texto: 'Each row is a word sharing out its attention, and the one marked is the one we have just calculated. The empty triangle is the future, which cannot be looked at. A transformer repeats this with many heads and many layers.', pista: 'Tap a row to mark it and go back to the steps with it.' },
    ];
  },
  alto: (W) => (W < 560 ? 480 : 440),
  dibujar(g, { W, f, d }) {
    const est = W < 560, { i, cons } = d, sale = 1 - tramo(f(5), 0, 0.25), c = est ? 25 : 50, tc = est ? 12 : 14;
    if (sale > 0) {
      // Hasta que no hay consulta, la tabla ocupa su sitio arriba.
      const pq = tramo(f(1), 0, 0.6), sube = (1 - pq) * (est ? 118 : 92), y0 = (est ? 176 : 148) - sube, dy = 34, X = est ? { t: 2, k: 66, s: 160, a: 150, v: W - 3 * c - 2 } : { t: 4, k: 96, s: 300, a: 324, v: W - 3 * c - 4 };
      const pv = tramo(f(4), 0, 0.3), yq = est ? 118 : 50, anchoBarra = X.v - X.a - (est ? 8 : 24);
      const vector = (v, x, y, color, max, alfa, marca) => v.forEach((n, k) => {
        g.caja(x + k * c, y - 12, c - 2, 24, { relleno: 'panel', radio: 3, alfa });
        g.caja(x + k * c, y - 12, c - 2, 24, { relleno: color, alfaRelleno: 0.12 + 0.45 * Math.min(1, n / max), color: marca ? color : undefined, grosor: 1.5, radio: 3, alfa });
        g.texto(num(n, 1), x + k * c + c / 2 - 1, y, { alin: 'center', tam: tc, alfa });
      });
      // Consulta, arriba, y sus tres mandos
      g.texto('Query', X.t, yq, { tam: 13, color: 'suave', alfa: sale * pq });
      const yi = y0 + i * dy, quieta = f(1) === 1 && f(5) === 0, ps0 = tramo(f(1), 0.5, 1) * sale, tx = est ? 66 : X.a, tl = est ? W - 66 - 46 : W - X.a - 60;
      vector(cons, X.k, mezcla(yi, yq, pq), 'd4', 2.6, sale * pq, true);
      if (ps0 > 0) RASGOS.forEach((r, k) => {
        const y = (est ? 16 : 18) + k * 32, x = tx + (cons[k] / TOPE) * tl;
        g.texto(r, tx - 12, y, { tam: 13, alin: 'right', alfa: ps0 }); g.caja(tx, y - 4, tl, 8, { relleno: 'linea', radio: 4, alfa: ps0 }); g.caja(tx, y - 4, x - tx, 8, { relleno: 'd4', radio: 4, alfa: ps0 });
        g.circulo(x, y, 8, { relleno: 'd4', color: 'panel', alfa: ps0 }); g.texto(num(cons[k], 1), tx + tl + 18, y, { tam: 13, peso: 600, alfa: ps0 });
        if (quieta) g.asa(x, y, 'q', (px) => ({ i, v: cons.map((z, m) => (m === k ? +limitar(((px - tx) / tl) * TOPE, 0, TOPE).toFixed(1) : z)) }), { eje: 'x', r: 12, paso: tl / 30, etiqueta: `Query, ${r}: ${num(cons[k], 1)}` });
      });
      const cab = (s, x, a, alin) => g.texto(s, x, y0 - (est ? 28 : 40), { tam: 13, color: 'suave', alfa: sale * a, alin }), pc = tramo(f(0), 0, 0.5);
      cab(est ? 'Key' : 'Key: what it offers', X.k, pc); cab(est ? 'Attention' : 'Score and attention', est ? X.a : X.s - 34, tramo(f(2), 0, 0.2)); cab(est ? 'Value' : 'Value: what it contributes', X.v, pv);
      if (!est) RASGOS.forEach((r, k) => { g.texto(r, X.k + (k + 0.5) * c - 1, y0 - 23, { tam: 12, alin: 'center', color: 'suave', alfa: sale * pc }); g.texto(r, X.v + (k + 0.5) * c - 1, y0 - 23, { tam: 12, alin: 'center', color: 'suave', alfa: sale * pv }); });

      const yr = y0 + N * dy + 18, vuela = tramo(f(4), 0.55, 0.85);
      for (let j = 0; j < N; j++) {
        const y = y0 + j * dy, tapada = j > i, a0 = turno(f(0), j, N) * sale, a = a0 * (tapada && f(2) > 0 ? 0.3 : 1);
        if (j === i && pq > 0) g.caja(X.t - 2, y - 14, est ? 60 : 84, 28, { relleno: 'marcador', radio: 4, alfa: sale * pq });
        g.texto(PALABRAS[j], X.t + 3, y, { peso: j === i ? 700 : 500, tam: est ? 14 : 16, alfa: a, color: j === i && pq > 0.5 ? 'marcadorTinta' : 'tinta' });
        vector(K[j], X.k, y, 'd1', 2.2, a);
        if (quieta) g.zona(X.t - 2, y - 16, est ? 62 : 86, 32, 'i', String(j), { etiqueta: `Make "${PALABRAS[j]}" look`, puesto: j === i });
        if (f(0) === 1 && f(5) === 0) g.nota(X.k, y - 13, 3 * c - 2, 26, `Key of "${PALABRAS[j]}": ${RASGOS.map((r, k) => `${r} ${num(K[j][k], 1)}`).join(', ')}.`);
        if (!est) { const m = Math.max(...K[j]); g.texto(m < 1 ? 'offers very little' : `offers mostly "${RASGOS[K[j].indexOf(m)]}"`, X.a, y, { tam: 14, color: m < 1 ? 'suave' : 'tinta', alfa: a0 * (1 - tramo(f(2), 0, 0.12)) }); }
        const ps = turno(f(2), j, i + 1, 0.2);
        if (tapada) { g.texto('covered', X.a, y, { tam: 13, color: 'suave', alfa: sale * tramo(f(2), 0, 0.3) }); continue; }
        if (ps > 0 && ps < 1) g.flecha(X.k + 1.5 * c, yq + 16, X.k + 1.5 * c, y - 14, { color: 'd4', p: ps, alfa: sale });
        const pa = tramo(f(3), 0.1, 0.9), x0 = X.a, L = anchoBarra, cuenta = cons.map((z, k) => `${num(z, 1)} × ${num(K[j][k], 1)}`).join(' + ');
        if (!est) { g.texto(num(d.s[j]), X.s + 4, y, { alin: 'right', tam: 14, alfa: ps * sale }); g.texto(`(${cuenta}) / √3`, x0, y, { tam: 13, color: 'suave', alfa: ps * sale * (1 - tramo(f(3), 0, 0.15)) }); }
        else if (pa < 0.5) g.texto(num(d.s[j]), X.a, y, { tam: 14, alfa: ps * sale });
        if (f(2) === 1 && f(5) === 0) g.nota(est ? X.a - 4 : X.s - 34, y - 13, est ? 66 : anchoBarra + 50, 26, `"${PALABRAS[i]}" with "${PALABRAS[j]}": ${cuenta} = ${num(punto(cons, K[j]))}. Divided by √3, ${num(d.s[j])}.`);
        const largo = Math.max(2, (est ? L : L - 46) * d.a[j] * pa);
        if (pa > 0) {
          g.caja(x0, y - (est ? 11 : 8), largo, est ? 22 : 16, { relleno: 'd2', radio: 3, alfa: sale * (est ? 0.45 : 1) });
          if (!est || pa >= 0.5) g.texto(`${num(100 * d.a[j], 0)}%`, est ? x0 + 6 : x0 + largo + 6, y, { tam: 13, peso: 600, alfa: sale * pa });
        }
        vector(V[j], X.v, y, 'd3', 1, sale * pv * mezcla(1, 0.25 + 0.75 * d.a[j] / d.orden[0][0], tramo(f(4), 0.3, 0.6)));
        // Una copia de cada valor cae a la suma, más visible cuanto más pesa.
        if (vuela > 0 && vuela < 1) vector(V[j], X.v, mezcla(y, yr, vuela), 'd3', 1, 0.15 + 0.85 * d.a[j]);
      }
      const pm = tramo(f(4), 0.75, 1);
      if (pm > 0) {
        g.texto(est ? `New vector of "${PALABRAS[i]}"` : `Weighted sum: the new vector of "${PALABRAS[i]}"`, X.v - 12, yr, { alin: 'right', tam: est ? 13 : 14, peso: 600, alfa: sale * pm });
        g.linea(X.v, yr - 20, X.v + 3 * c, yr - 20, { color: 'lineaFuerte', alfa: sale * pm });
        vector(d.mezclado, X.v, yr, 'd5', 1, sale * pm, true);
        if (f(4) === 1 && f(5) === 0) g.nota(X.v, yr - 13, 3 * c - 2, 26, `Living being ${num(d.mezclado[0])}, action ${num(d.mezclado[1])} and state ${num(d.mezclado[2])}: each value multiplied by its percentage, all added up.`);
      }
    }
    // Matriz completa
    const pm = tramo(f(5), 0.25, 0.5);
    if (pm > 0) {
      const lado = Math.min((W - 84 - 22) / N, 48), x0 = est ? 78 : Math.max(78, (W - lado * N) / 2 - 10), y0 = 62;
      PALABRAS.forEach((p, k) => {
        g.texto(p, x0 - 8, y0 + (k + 0.5) * lado, { alin: 'right', tam: 14, alfa: pm, peso: k === i ? 700 : 450 });
        g.c.save(); g.c.translate(x0 + (k + 0.5) * lado, y0 - 10); g.c.rotate(-0.6); g.texto(p, 0, 0, { tam: 13, alfa: pm, girado: true }); g.c.restore();
        for (let j = 0; j < N; j++) {
          const x = x0 + j * lado, y = y0 + k * lado, pc = turno(tramo(f(5), 0.35, 1), k, N) * pm, m = d.matriz[k][j];
          if (f(5) === 1) g.zona(x - 1, y - 1, lado, lado, 'i', String(k), { etiqueta: `Row of "${PALABRAS[k]}"`, puesto: k === i, nota: j > k ? `When it is the turn of "${PALABRAS[k]}", "${PALABRAS[j]}" has not been written yet.` : `"${PALABRAS[k]}" gives ${num(100 * m, 0)}% of its attention to ${j === k ? 'itself' : `"${PALABRAS[j]}"`}.` });
          if (j > k) { g.caja(x, y, lado - 2, lado - 2, { color: 'linea', raya: [3, 3], grosor: 1, radio: 3, alfa: pm }); continue; }
          g.caja(x, y, lado - 2, lado - 2, { relleno: 'panel', radio: 3, alfa: pm });
          g.caja(x, y, lado - 2, lado - 2, { relleno: 'd2', alfaRelleno: m, radio: 3, alfa: pc });
          g.texto(num(100 * m, 0), x + lado / 2 - 1, y + lado / 2 - 1, { alin: 'center', tam: 13, alfa: pc, color: !g.oscuro && m > 0.6 ? 'fondo' : 'tinta' });
        }
      });
      g.caja(x0 - 3, y0 + i * lado - 3, lado * N + 4, lado + 4, { color: 'tinta', grosor: 2.5, alfa: tramo(f(5), 0.85, 1) });
      g.texto('Percentage of attention', x0 + (N * lado) / 2, y0 + N * lado + 16, { alin: 'center', tam: 13, color: 'suave', alfa: pm });
    }
  },
};
