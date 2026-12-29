import { num, tramo, turno, mezcla, limitar } from '../nucleo/lienzo.js';

// Posiciones escritas a mano para una pregunta de soporte; la fusión (RRF) se calcula.
const DOCS = { a: 'Error E-204: card expired', b: 'The bank declines the payment', c: 'List of error codes', d: 'Change the payment method', e: 'Order history', f: 'Error E-240: no connection' };
// Cada búsqueda devuelve cinco. El sexto documento de la lista es el que no ha encontrado.
const PALABRAS = ['a', 'c', 'f', 'e', 'd', 'b'], SENTIDO = ['b', 'd', 'a', 'e', 'c', 'f'], RELEVANTES = ['a', 'b'], SALEN = 5;
const RERANK = ['a', 'b', 'd', 'c', 'e', 'f'];
const mover = (l, x, i) => { const r = l.filter((y) => y !== x); r.splice(i, 0, x); return r; };

export default {
  titulo: 'Fusing searches',
  entradilla: 'Why good search engines combine exact words and meaning.',
  descripcion: 'Two lists of results, one by words and one by meaning, are merged into one according to the position of each document, and a model reorders the first ones.',
  controles: [{ id: 'k', etiqueta: 'Constant k', tipo: 'opciones', valor: '60', opciones: [['1', '1 (the first ones rule)'], ['60', '60 (the usual value)']] },
    { id: 'pal', tipo: 'libre', valor: PALABRAS }, { id: 'sen', tipo: 'libre', valor: SENTIDO }, { id: 'sel', tipo: 'libre', valor: 'a' }],
  reto: {
    texto: 'Get "Change the payment method" to win the fused list without being first in either of the two.',
    bien: 'Fusion rewards agreement: two good positions add up to more than one first place and one bad one. That is why the ones that were first also have to be pushed down.',
    solucion: { k: '60', sel: 'd', pal: ['a', 'd', 'c', 'f', 'e', 'b'], sen: ['b', 'd', 'e', 'c', 'a', 'f'] }, paso: 4,
    logrado: (v, d) => d.s[0].x === 'd' && d.s[0].s > d.s[1].s + 1e-9 && d.s[0].i > 0 && d.s[0].j > 0,
  },
  preparar({ k, pal, sen, sel }) {
    k = +k;
    const s = Object.keys(DOCS).map((x) => { const i = pal.indexOf(x), j = sen.indexOf(x), p = i < SALEN ? 1 / (k + i + 1) : 0, q = j < SALEN ? 1 / (k + j + 1) : 0; return { x, i, j, p, q, s: p + q }; }).sort((a, b) => b.s - a.s);
    const pasan = s.slice(0, SALEN).map((o) => o.x).sort((a, b) => RERANK.indexOf(a) - RERANK.indexOf(b));
    return { k, s, max: s[0].s, fin: [...pasan, s[SALEN].x], o: s.find((o) => o.x === sel), fuera: s[SALEN].x, dec: k === 1 ? 2 : 4 };
  },
  pasos: (v, d) => [
    { titulo: 'Searching by words', dur: 2, texto: 'The question is "I get E-204 when paying". The word search (BM25) nails the exact code, but does not find "The bank declines the payment", because it does not treat "paying" and "payment" as the same word.' },
    { titulo: 'Searching by meaning', dur: 2, texto: 'Embeddings do understand that it is about declined payments. In exchange, codes mean little to them and the page for E-204 drops to third place. In yellow, the two documents that really answer.' },
    { titulo: 'Adding up scores does not work', dur: 2.6, texto: 'BM25 gives numbers like 12.4 and the cosine, like 0.83. They are not on the same scale: when added together, meaning hardly counts. The most widely used solution looks only at the position of each document in each list.' },
    { titulo: 'Each position gives points', dur: 3.4, texto: `In reciprocal rank fusion (RRF), each list contributes 1 / (${d.k} + position). "${DOCS[v.sel]}" ${d.o.p && d.o.q ? `adds up 1/${d.k + d.o.i + 1} + 1/${d.k + d.o.j + 1} = ${num(d.o.s, d.dec)}` : `only appears in one list: 1/${d.k + (d.o.p ? d.o.i : d.o.j) + 1} = ${num(d.o.s, d.dec)}`}. ${d.k === 1 ? 'With k = 1, a first place is worth the same as two third places.' : 'Appearing in both lists weighs a lot.'}`, pista: 'Tap a document and drag its number in either of the two lists.' },
    { titulo: 'A model reorders the first ones', dur: 2.6, texto: `Finally, a reranker reads the question next to each candidate and orders them better. It is more accurate and slower, so it only receives the first five from the fusion. ${RELEVANTES.includes(d.fuera) ? `"${DOCS[d.fuera]}" has been left out and nobody can rescue it any more.` : 'The model that answers receives the first three.'} The initial positions and the reranker's are written by hand.`, pista: 'Move documents in the lists and see which one is left without being reordered.' },
  ],
  alto: (W) => (W < 560 ? 640 : 340),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, h = est ? 40 : 38, sep = est ? 6 : 8, w = est ? (W - 10) / 2 : (W - 100) / 3, Y = (i) => y0 + i * (h + sep);
    const xA = 2, xB = W - w - 2, xC = est ? 2 : (W - w) / 2, wC = est ? W - 4 : w, y0 = 34, yC = est ? 34 + 6 * (h + sep) + 34 : 34, YC = (i) => yC + i * (h + sep);
    const p3 = f(3), p4 = f(4), q0 = tramo(p3, 0, 0.12), q3 = tramo(p3, 0.15, 0.8), q4 = tramo(p4, 0.2, 0.8), quieto = p3 === 1 && (p4 === 0 || p4 === 1);
    const cab = (s, x, y, a, color) => { if (color) g.caja(x, y - 6, 12, 12, { relleno: color, radio: 3, alfa: a }); g.texto(s, x + (color ? 18 : 0), y, { tam: 13, color: 'suave', alfa: a }); };
    cab('By words', xA, 14, tramo(f(0), 0, 0.3), 'd1'); cab('By meaning', xB, 14, tramo(f(1), 0, 0.3), 'd2');
    const fila = (x, y, ww, id, pos, a, marca, o = {}) => {
      if (a <= 0) return;
      const el = q0 > 0 && id === v.sel, falta = o.falta;
      g.caja(x, y, ww, h, { relleno: falta ? 'fondo' : 'panel', color: el ? 'acento' : marca && !falta ? 'tinta' : 'linea', grosor: el ? 3 : 1.5, raya: falta ? [5, 5] : [], alfa: a });
      if (o.barra) o.barra(a);
      g.caja(x + 5, y + h / 2 - 11, 22, 22, { relleno: marca ? 'marcador' : 'panel2', radio: 4, alfa: a * (falta ? 0.5 : 1) });
      g.texto(falta ? '–' : String(pos), x + 16, y + h / 2, { alin: 'center', peso: 700, tam: 13, alfa: a, color: marca ? 'marcadorTinta' : 'tinta' });
      const e = { tam: est ? 12 : 13, peso: el ? 650 : 500, alfa: a, interlinea: 14, color: falta ? 'suave' : 'tinta' }, ls = g.partir(DOCS[id], ww - 40 - (o.margen ?? 0), e);
      g.parrafo(DOCS[id], x + 36, y + h / 2 - (ls.length - 1) * 7, ww - 40 - (o.margen ?? 0), e);
    };
    const marca = (id) => f(1) >= 0.9 && RELEVANTES.includes(id), apagado = 1 - 0.35 * tramo(p3, 0.7, 1);
    // Las dos listas. Hasta el paso 4 se ven las de partida; después, como las deje quien lee.
    for (const [x, de, lista, id, a] of [[xA, PALABRAS, v.pal, 'pal', f(0)], [xB, SENTIDO, v.sen, 'sen', f(1)]]) for (const doc of de) {
      const i = de.indexOf(doc), k = lista.indexOf(doc), y = Y(mezcla(i, k, q0)), el = doc === v.sel, puesto = q0 > 0.5 ? k : i;
      fila(x, y, w, doc, puesto + 1, turno(a, i, 6) * (el ? 1 : apagado), marca(doc), { falta: puesto >= SALEN });
      if (!quieto) continue;
      const donde = `"${DOCS[doc]}", ${k < SALEN ? `position ${k + 1}` : 'outside'} ${id === 'pal' ? 'by words' : 'by meaning'}`;
      if (el) g.asa(x + 16, y + h / 2, id, (_, py) => mover(lista, doc, limitar(Math.round((py - y0 - h / 2) / (h + sep)), 0, 5)), { eje: 'y', paso: h + sep, r: 13, etiqueta: donde });
      else g.zona(x, y, w, h, 'sel', doc, { etiqueta: `Choose ${donde}`, nota: k < SALEN ? `Contributes 1 / (${d.k} + ${k + 1}) = ${num(1 / (d.k + k + 1), d.dec)}` : 'Not in this list: contributes 0' });
    }
    // Escalas incompatibles: la suma, a tamaño real
    const p2 = tramo(f(2), 0, 0.3) * (1 - tramo(p3, 0, 0.15));
    if (p2 > 0) {
      const cx = W / 2, y = est ? yC + 6 : 92, bw = est ? W - 20 : w - 10, x = cx - bw / 2, s = 13.23, z = tramo(f(2), 0.25, 0.65), u = tramo(f(2), 0.6, 0.95), op = { alin: 'center', peso: 600, alfa: p2, tam: 24 };
      g.texto('12,4', cx - 58, y, { ...op, color: 'd1' }); g.texto('+', cx, y, { ...op, alfa: z * p2 }); g.texto('0,83', cx + 58, y, { ...op, color: 'd2' });
      g.caja(x, y + 32, (bw - 2) * (12.4 / s) * z, 34, { relleno: 'd1', radio: 3, alfa: p2 }); g.caja(x + (bw - 2) * (12.4 / s) + 2, y + 32, (bw - 2) * (0.83 / s) * z, 34, { relleno: 'd2', radio: 3, alfa: p2 });
      g.texto('palabras', x, y + 82, { tam: 13, color: 'suave', alfa: u * p2 }); g.texto('significado', x + bw, y + 82, { tam: 13, color: 'suave', alin: 'right', alfa: u * p2 });
      g.parrafo('Different scales: BM25 decides alone.', cx, y + 114, bw, { alin: 'center', tam: 15, peso: 600, color: 'mal', alfa: u * p2, interlinea: 20 });
    }
    if (p3 > 0) {
      cab(p4 > 0.4 ? 'Reordered by the model' : 'Fused list', xC, est ? yC - 16 : 14, tramo(p3, 0, 0.2));
      // Qué puesto de cada lista alimenta a cada documento
      if (!est) for (const [k, o] of d.s.entries()) for (const [x1, x2, pos, p, color] of [[xA + w, xC, o.i, o.p, 'd1'], [xB, xC + wC, o.j, o.q, 'd2']]) if (p) g.enlace(x1, Y(pos) + h / 2, x2, YC(k) + h / 2, { color, grosor: o.x === v.sel ? 4 : 1.5, alfa: (o.x === v.sel ? 1 : 0.3) * tramo(p3, 0.75, 1) * (1 - tramo(p4, 0, 0.2)) });
      d.s.forEach((o, k) => {
        const fin = p4 > 0 ? d.fin.indexOf(o.x) : k, y = YC(mezcla(k, fin, q4)), a = tramo(p3, 0.05, 0.3), corte = k >= SALEN ? 1 - 0.5 * tramo(p4, 0, 0.2) : 1;
        // Los originales viajan desde cada lista hasta su puesto nuevo
        for (const [x0, pos, p, color] of [[xA, o.i, o.p, 'd1'], [xB, o.j, o.q, 'd2']]) if (p && q3 > 0 && q3 < 1) g.caja(mezcla(x0, xC, q3), mezcla(Y(pos), y, q3), mezcla(w, wC, q3), h, { color, grosor: 2.5, alfa: 0.9 * (1 - q3 * 0.5) });
        const z = tramo(p3, 0.8, 1) * (1 - q4), bw = est ? wC * 0.3 : wC - 6, bx = est ? xC + wC - bw - 56 : xC + 3, by = est ? y + h / 2 - 5 : y + h - 7, bh = est ? 10 : 5;
        // La puntuación es la suma de lo que pone cada lista
        const barra = () => { if (z <= 0) return; g.caja(bx, by, (bw * o.p / d.max) * z, bh, { relleno: 'd1', radio: 1 }); g.caja(bx + bw * o.p / d.max + (o.p ? 1.5 : 0), by, Math.max(0, (bw * o.q / d.max) * z - 1.5), bh, { relleno: 'd2', radio: 1 }); };
        fila(xC, y, wC, o.x, Math.round(mezcla(k, fin, q4)) + 1, (q3 >= 1 ? 1 : tramo(q3, 0.7, 1) * a) * corte, marca(o.x), { margen: est ? (wC * 0.3 + 58) * (1 - q4) : 0, barra });
        if (est) g.texto(num(o.s, d.dec), xC + wC - 8, y + h / 2, { alin: 'right', tam: 13, peso: 600, alfa: z });
        if (quieto) { const nota = p4 === 1 ? (k >= SALEN ? 'Sixth in the fusion: the reranker has not read it.' : `It was number ${k + 1} in the fusion.`) : `${o.p ? `1/${d.k + o.i + 1}` : '0'} + ${o.q ? `1/${d.k + o.j + 1}` : '0'} = ${num(o.s, d.dec)}`; g.zona(xC, y, wC, h, 'sel', o.x, { puesto: o.x === v.sel, etiqueta: `Choose "${DOCS[o.x]}"`, nota }); }
      });
      if (p4 > 0) g.caja(xC - (est ? 1 : 6), yC - 5, wC + (est ? 2 : 12), 3 * (h + sep) + 2, { color: 'd2', grosor: 2.5, alfa: tramo(p4, 0.7, 0.9) });
    }
  },
};
