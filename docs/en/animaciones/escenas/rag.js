import { num, tramo, turno, coseno, mezcla, limitar } from '../nucleo/lienzo.js';

// Búsqueda real en miniatura: cada trozo se convierte en un vector contando palabras (TF-IDF) y se compara por coseno.
const TROZOS = [
  ['Holidays', 'Each person has 23 days of holiday a year.'],
  ['Holidays', 'Holidays are requested 15 days in advance.'],
  ['Remote work', 'You can work remotely up to three days a week.'],
  ['Remote work', 'The company pays for the chair and screen at home.'],
  ['Expenses', 'Travel expenses are sent before the 5th.'],
];
// Pregunta, respuesta escrita a mano y trozo que la contiene. La cuarta pide lo mismo que la primera con otras palabras.
const NOSE = 'I can\'t find it in the documents.';
const PREGUNTAS = {
  a: ['How far in advance are holidays requested?', '15 days in advance [2].', 1],
  b: ['Does the company pay for the screen at home?', 'Yes, the screen and also the chair [4].', 3],
  c: ['Is there a nursery service?', NOSE, -1],
  d: ['How many days before my break do I tell you?', '15 days in advance [2].', 1],
};
const LETRAS = Object.keys(PREGUNTAS), TODOS = [1, 1, 1, 1, 1];
const VACIAS = new Set('a an and are at be before can do does each far for from has have how i in is it many my of on the there to up you'.split(' '));
const raiz = (w) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, 6);
const palabras = (s) => (s.normalize('NFC').match(/[\p{L}\d]+/gu) ?? []).filter((w) => !VACIAS.has(w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
const raices = (s) => palabras(s).map(raiz), DOCS = TROZOS.map(([t, s]) => raices(`${t} ${s}`)), VOCAB = [...new Set(DOCS.flat())];
// Cómo se escribe cada raíz la primera vez que sale
const FORMA = VOCAB.map((r) => palabras(TROZOS.flat().join(' ')).find((w) => raiz(w) === r).toLowerCase());

export default {
  titulo: 'RAG from start to finish',
  entradilla: 'How a model answers with your documents, which it never saw in training.',
  descripcion: 'Some documents are cut into chunks and turned into vectors. The question is compared with each chunk, the most similar ones are copied into the prompt, and the model answers citing them.',
  controles: [
    { id: 'p', etiqueta: 'Question', tipo: 'opciones', valor: 'a', opciones: [['a', 'Notice for holidays'], ['b', 'Screen at home'], ['c', 'Nursery (not there)'], ['d', 'Notice of the break (other words)']] },
    { id: 'k', etiqueta: 'Chunks that are retrieved', tipo: 'rango', min: 1, max: 3, paso: 1, valor: 2 },
    { id: 'umbral', tipo: 'libre', valor: 0.05 }, { id: 'indice', tipo: 'libre', valor: TODOS },
  ],
  reto: {
    texto: 'Ask about the break, in other words, and even so get the chunk with the answer into the prompt.',
    bien: 'The question only shares "days" with the chunks, so the right one does not come out among the first. Asking for more chunks, or removing the ones in the way, makes up for a weak search.',
    solucion: { p: 'd', k: 3, umbral: 0.05, indice: TODOS }, paso: 6, logrado: (v, d) => v.p === 'd' && d.acierta,
  },
  preparar({ p, k, umbral, indice }) {
    // El peso de cada palabra depende de los trozos que hay en el índice: cuanto más rara, más pesa.
    const dentro = DOCS.filter((_, i) => indice[i]), idf = VOCAB.map((w) => Math.log((1 + dentro.length) / (1 + dentro.filter((d) => d.includes(w)).length)) + 1);
    const vector = (ws) => VOCAB.map((w, i) => ws.filter((x) => x === w).length * idf[i]), V = DOCS.map(vector);
    const [q, r, bueno] = PREGUNTAS[p], vq = vector(raices(q)), s = V.map((v) => coseno(v, vq));
    const orden = s.map((x, i) => [x, i]).filter(([, i]) => indice[i]).sort((a, b) => b[0] - a[0]), pasan = orden.filter(([x]) => x > umbral), elegidos = pasan.slice(0, k).map(([, i]) => i);
    return { q, vq, s, V, idf, elegidos, max: orden[0] ?? [0, -1], bueno, acierta: elegidos.includes(bueno), r: elegidos.includes(bueno) ? r : NOSE };
  },
  pasos: (v, d) => {
    const n = d.elegidos.length;
    return [
      { titulo: 'The documents are cut into chunks', dur: 2.4, texto: 'Three internal rules are split into one-sentence chunks. They are cut up because a vector sums up an idea better than a whole manual, and because then only what is needed goes into the prompt.' },
      { titulo: 'Each chunk is turned into a vector', dur: 2.6, texto: 'The coloured cells are the words the chunk contains. To make it easy to follow, here the vector only counts words; an embedding model also captures synonyms.' },
      { titulo: 'The question goes through the same thing', dur: 2.2, texto: d.vq.some(Boolean) ? 'The question is turned into a vector with the same recipe. If different recipes were used, comparing them would make no sense.' : 'The question is converted with the same recipe, but none of its words appears in the documents and its vector is left empty.', pista: 'Tap the question to change it.' },
      { titulo: 'The most similar chunks are searched for', dur: 3, texto: n ? `The cosine between the question and each chunk is calculated. Number ${d.max[1] + 1} wins, with ${num(d.max[0])}, and the search ${n > 1 ? `retrieves the best ${n}` : 'retrieves only that one'}.${n < v.k ? ' The others do not pass the threshold.' : ''}` : `${d.max[1] < 0 ? 'There are no chunks left in the index' : d.max[0] > 0 ? 'No chunk passes the threshold' : 'No chunk is similar to the question'}, so nothing is retrieved. Knowing that there is no answer is a result too.`, pista: 'Drag the threshold, or tap a chunk to take it out of the index.' },
      { titulo: 'The prompt is put together', dur: 2.8, texto: `The model receives an instruction, ${n ? 'the retrieved chunks with their numbers' : 'the warning that there are no chunks'} and the question. Nothing has been retrained: the knowledge travels in the text.`, pista: 'Remove a chunk or change the question and see what goes into the prompt.' },
      { titulo: 'The model answers and cites', dur: 2.6, texto: `${d.acierta ? 'The citation lets you check where each piece of information comes from. If the search fails, the answer will fail too, and that is why they are evaluated separately.' : d.bueno < 0 ? 'With the right instruction, the model admits that it does not know instead of inventing a rule.' : v.indice[d.bueno] ? `The answer is in chunk ${d.bueno + 1}, but the search has not retrieved it. The model cannot use what does not reach it.` : `The answer was in chunk ${d.bueno + 1}, which is no longer in the index. The model cannot use what does not reach it.`} In this animation the answer was written beforehand.`, pista: 'Take the cited chunk out of the index and see what it answers.' },
    ];
  },
  alto: (W) => (W < 560 ? 812 : 446),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, aw = est ? W - 4 : W * 0.5 - 14, alto = est ? 62 : 66, paso = alto + (est ? 7 : 10), y0 = 28, fin = y0 + 5 * paso;
    g.texto('Documents in chunks', 2, 10, { tam: 13, color: 'suave' });
    const p0 = tramo(f(0), 0.2, 0.9), pv = f(1), ps = tramo(f(3), 0, 0.7), pe = tramo(f(3), 0.7, 1), cw = Math.min(9, (aw - 100) / VOCAB.length), X = (s) => 18 + s * (aw - 18);
    TROZOS.forEach(([doc, s], i) => {
      // Los trozos del mismo documento empiezan pegados y se separan.
      const junto = i > 0 && TROZOS[i - 1][0] === doc, y = y0 + i * paso - (junto ? (paso - alto + 2) * (1 - p0) : 0), si = d.elegidos.includes(i), dentro = v.indice[i] || ps === 0, comunes = VOCAB.filter((_, k) => d.V[i][k] && d.vq[k]).length;
      const alfa = !dentro ? 1 - 0.6 * ps : pe > 0 && !si ? 1 - 0.4 * pe : 1;
      g.caja(2, y, aw, alto, { relleno: dentro ? 'panel' : 'fondo', color: si && pe > 0.5 ? 'tinta' : 'linea', grosor: si && pe > 0.5 ? 2.5 : 1.5, raya: dentro ? [] : [5, 5], alfa });
      // El parecido llena el trozo de izquierda a derecha
      if (dentro && d.s[i] > 0) g.caja(3.5, y + 1.5, (X(d.s[i]) - 4) * ps, alto - 3, { relleno: 'd5', alfaRelleno: d.s[i] > v.umbral ? 0.24 : 0.1, radio: 4 });
      // Umbral: solo pasa lo que llega más allá de la línea
      if (pe > 0) g.linea(X(v.umbral), y - 4, X(v.umbral), y + alto + 6, { color: 'd4', grosor: 2.5, raya: [6, 5], alfa: pe * (dentro ? 1 : 0.4) });
      if (si && pe > 0) g.caja(10, y + 8, 22, 20, { relleno: 'marcador', radio: 4, alfa: pe });
      g.texto(String(i + 1), 21, y + 18, { alin: 'center', peso: 700, tam: 14, alfa: alfa * p0, color: si && pe > 0.5 ? 'marcadorTinta' : 'tinta' });
      g.parrafo(s, 40, y + 18, aw - 48, { tam: est ? 13 : 14, interlinea: 16, alfa });
      // Vector como tira de casillas; al buscar se encienden las que coinciden con la pregunta
      const yv = y + alto - (est ? 13 : 15);
      VOCAB.forEach((_, k) => { const a = turno(pv, i, 5, 0.6), x = d.V[i][k], igual = x && d.vq[k] && ps > 0.1; g.caja(40 + k * cw, igual ? yv - 2 : yv, cw - 1.5, igual ? 12 : 8, { relleno: igual ? 'd4' : x ? 'd1' : 'linea', radio: 1, alfa: a * alfa }); });
      if (ps > 0) g.texto(dentro ? num(d.s[i]) : 'out', aw - 6, yv + 3, { alin: 'right', tam: 14, peso: 650, alfa: (si ? 1 : 0.8) * ps });
      if (f(3) === 1) g.zona(2, y, aw, alto, 'indice', (l) => l.map((z, k) => (k === i ? 1 - z : z)), { puesto: !!v.indice[i], etiqueta: `Chunk ${i + 1} in the index`, nota: !v.indice[i] ? 'Out of the index: the search does not see it.' : comunes ? `It shares with the question: ${VOCAB.flatMap((_, k) => (d.V[i][k] && d.vq[k] ? [FORMA[k]] : [])).join(', ')}.` : 'It shares no word with the question.' });
      else if (f(1) === 1) g.nota(2, y, aw, alto, `Words that count: ${VOCAB.flatMap((_, k) => (d.V[i][k] ? [FORMA[k]] : [])).join(', ')}.`);
    });
    if (pe > 0) {
      const xu = X(v.umbral), izq = v.umbral > 0.6;
      g.circulo(xu, fin + 6, 6, { relleno: 'd4', alfa: pe });
      g.texto(`threshold ${num(v.umbral)}`, limitar(xu, 14, aw) + (izq ? -20 : 20), fin + 6, { alin: izq ? 'right' : 'left', tam: 14, peso: 600, color: 'd4', alfa: pe });
      if (f(3) === 1) g.asa(xu, fin + 6, 'umbral', (x) => +limitar((x - 18) / (aw - 18), 0.02, 0.95).toFixed(2), { eje: 'x', etiqueta: `Similarity threshold: ${num(v.umbral)}` });
    }

    // Columna derecha (o parte de abajo): documentos enteros, palabras, pregunta, prompt y respuesta
    const x = est ? 2 : W * 0.5 + 14, w = est ? W - 4 : W * 0.5 - 16, yb = est ? fin + 36 : 10;
    const pd = 1 - tramo(f(1), 0, 0.15);
    if (pd > 0) {
      g.texto('Whole documents', x, yb, { tam: 13, color: 'suave', alfa: pd }); let yd = yb + 14;
      ['Holidays', 'Remote work', 'Expenses'].forEach((doc) => {
        const ls = TROZOS.map((t, i) => [t[1], i]).filter(([, i]) => TROZOS[i][0] === doc), altos = ls.map(([s]) => g.partir(s, w - 24, { tam: 13 }).length * 17), h = 38 + altos.reduce((a, b) => a + b, 0) + (ls.length - 1) * 12;
        g.caja(x, yd, w, h, { relleno: 'fondo', color: 'lineaFuerte', grosor: 1.5, alfa: pd }); g.texto(doc, x + 12, yd + 16, { tam: 14, peso: 700, alfa: pd }); let yl = yd + 38;
        ls.forEach(([s, i], k) => {
          const a = turno(p0, i, 5);
          if (k) g.linea(x + 6, yl - 14, x + 6 + (w - 12) * tramo(f(0), 0, 0.25), yl - 14, { color: 'd4', grosor: 2, raya: [6, 5], alfa: pd });
          g.parrafo(s, x + 12, yl, w - 24, { tam: 13, interlinea: 17, color: 'suave', alfa: pd });
          if (a > 0 && a < 1) g.caja(mezcla(x + 6, 2, a), mezcla(yl - 10, y0 + i * paso, a), mezcla(w - 12, aw, a), mezcla(altos[k] + 4, alto, a), { color: 'd1', grosor: 2.5, alfa: 0.9 });
          yl += altos[k] + 12;
        });
        yd += h + 10;
      });
    }
    const pp = tramo(f(1), 0.2, 0.5) * (1 - tramo(f(2), 0, 0.2));
    if (pp > 0) {
      g.texto('One cell per word. Rare ones weigh more.', x, yb, { tam: 13, color: 'suave', alfa: pp });
      const cols = 3, c = (w - 8) / cols, hf = est ? 30 : 38, m = Math.max(...d.idf);
      FORMA.forEach((s, k) => { const xx = x + (k % cols) * (c + 4), y = yb + 16 + Math.floor(k / cols) * hf, a = turno(tramo(f(1), 0.2, 1), k, VOCAB.length, 0.8) * pp; g.caja(xx, y, c, hf - 6, { relleno: 'panel', color: 'linea', grosor: 1, alfa: a }); g.caja(xx, y, (c * d.idf[k]) / m, hf - 6, { relleno: 'd1', alfaRelleno: 0.2, alfa: a }); g.texto(s, xx + 7, y + hf / 2 - 3, { tam: est ? 12 : 13, peso: 600, alfa: a }); });
    }
    const p2 = tramo(f(2), 0.15, 0.55);
    g.texto('Question', x, yb, { tam: 13, color: 'suave', alfa: p2 });
    g.caja(x, yb + 14, w, 52, { relleno: 'd4', alfaRelleno: 0.1, color: 'd4', grosor: 1.5, alfa: p2 });
    g.parrafo(d.q, x + 10, yb + 29, w - 20, { tam: est ? 13 : 14, peso: 600, interlinea: 15, alfa: p2 });
    VOCAB.forEach((_, k) => g.caja(x + 10 + k * cw, yb + 53, cw - 1.5, 8, { relleno: d.vq[k] ? 'd4' : 'linea', radio: 1, alfa: tramo(f(2), 0.5, 0.95) }));
    if (f(2) === 1) g.zona(x, yb + 14, w, 52, 'p', LETRAS[(LETRAS.indexOf(v.p) + 1) % LETRAS.length], { etiqueta: `Question: ${d.q} Tap to go to the next one` });

    const p4 = tramo(f(4), 0, 0.3), yp = yb + 84, lineas = [], o = { tam: 13, interlinea: 16 };
    lineas.push(['Answer only with these texts and cite the number.', 'tinta', -1]);
    d.elegidos.forEach((i) => lineas.push([`[${i + 1}] ${TROZOS[i][1]}`, 'tinta', i]));
    if (!d.elegidos.length) lineas.push(['(no chunk found)', 'suave', -1]);
    lineas.push([`Question: ${d.q}`, 'tinta', -1]);
    const altos = lineas.map(([s]) => g.partir(s, w - 20, o).length * 16 + 5), hp = altos.reduce((a, b) => a + b, 0) + 14;
    g.texto('Prompt', x, yp, { tam: 13, color: 'suave', alfa: p4 });
    g.caja(x, yp + 14, w, hp, { color: 'lineaFuerte', relleno: 'fondo', grosor: 1.5, alfa: p4 });
    let yy = yp + 30;
    const p5 = tramo(f(5), 0, 0.2), yr = yp + 14 + hp + 18;
    lineas.forEach(([s, color, i], k) => {
      const a = turno(tramo(f(4), 0.2, 1), k, lineas.length), n = altos[k], cita = i === d.bueno && i >= 0;
      if (i >= 0) g.caja(x + 4, yy - 9, w - 8, n - 3, { relleno: cita && p5 > 0 ? 'd5' : 'd1', alfaRelleno: cita && p5 > 0 ? 0.28 : 0.13, radio: 3, alfa: a });
      // El trozo elegido viaja desde su sitio hasta el prompt.
      if (i >= 0 && a > 0 && a < 1) g.caja(mezcla(2, x + 4, a), mezcla(y0 + i * paso, yy - 9, a), aw, mezcla(alto, n, a), { color: 'd1', grosor: 2, alfa: 1 - a * 0.5 });
      g.parrafo(s, x + 10, yy, w - 20, { ...o, color, alfa: a });
      yy += n;
    });
    g.texto('Answer', x, yr, { tam: 13, color: 'suave', alfa: p5 });
    const cr = d.acierta ? 'd5' : 'lineaFuerte';
    g.caja(x, yr + 12, w, 36, { relleno: cr, alfaRelleno: 0.14, color: cr, grosor: 1.5, alfa: p5 });
    g.texto(d.r.slice(0, Math.round(d.r.length * tramo(f(5), 0.2, 0.9))), x + 10, yr + 30, { tam: est ? 14 : 15, peso: 600 });
  },
};
