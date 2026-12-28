import { num, tramo, turno, coseno, mezcla } from '../nucleo/lienzo.js';

// Búsqueda real en miniatura: cada trozo se convierte en un vector contando palabras (TF-IDF) y se compara por coseno.
const TROZOS = [
  ['Vacaciones', 'Cada persona tiene 23 días de vacaciones al año.'],
  ['Vacaciones', 'Las vacaciones se piden con 15 días de antelación.'],
  ['Teletrabajo', 'Se puede teletrabajar hasta tres días por semana.'],
  ['Teletrabajo', 'La empresa paga la silla y la pantalla de casa.'],
  ['Gastos', 'Los gastos de viaje se envían antes del día 5.'],
];
const PREGUNTAS = {
  a: ['¿Con cuánta antelación se piden las vacaciones?', 'Con 15 días de antelación [2].'],
  b: ['¿La empresa paga la pantalla de casa?', 'Sí, la pantalla y también la silla [4].'],
  c: ['¿Hay servicio de guardería?', 'No lo encuentro en los documentos.'],
};
const VACIAS = new Set('a al con cada casa cuanta de del el en es hasta hay la las los por que se si tiene y puede antes'.split(' ').filter((x) => x !== 'casa'));
const raices = (s) => (s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]+/g) ?? []).filter((w) => !VACIAS.has(w)).map((w) => w.slice(0, 6));
const DOCS = TROZOS.map(([t, s]) => raices(`${t} ${s}`)), VOCAB = [...new Set(DOCS.flat())];
const idf = VOCAB.map((w) => Math.log((1 + DOCS.length) / (1 + DOCS.filter((d) => d.includes(w)).length)) + 1);
const vector = (ws) => VOCAB.map((w, i) => ws.filter((x) => x === w).length * idf[i]);
const VECTORES = DOCS.map(vector);

export default {
  titulo: 'RAG de principio a fin',
  entradilla: 'Cómo responde un modelo con tus documentos, que nunca vio al entrenarse.',
  descripcion: 'Unos documentos se trocean y se convierten en vectores. La pregunta se compara con cada trozo, los más parecidos se copian en el prompt y el modelo responde citándolos.',
  controles: [
    { id: 'p', etiqueta: 'Pregunta', tipo: 'opciones', valor: 'a', opciones: [['a', 'Antelación de las vacaciones'], ['b', 'Pantalla de casa'], ['c', 'Guardería (no está)']] },
    { id: 'k', etiqueta: 'Trozos que se recuperan', tipo: 'rango', min: 1, max: 3, paso: 1, valor: 2 },
  ],
  preparar({ p, k }) {
    const [q, r] = PREGUNTAS[p], vq = vector(raices(q)), s = VECTORES.map((v) => coseno(v, vq));
    const orden = s.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]);
    return { q, r, vq, s, elegidos: orden.slice(0, k).filter(([x]) => x > 0.05).map(([, i]) => i), max: orden[0] };
  },
  pasos: (v, d) => [
    { titulo: 'Los documentos se trocean', dur: 2.4, texto: 'Tres normas internas se parten en trozos de una frase. Se trocea porque un vector resume mejor una idea que un manual entero, y porque luego se pega en el prompt solo lo necesario.' },
    { titulo: 'Cada trozo se convierte en un vector', dur: 2.6, texto: 'Las casillas oscuras son las palabras que contiene el trozo. Para que se pueda seguir, aquí el vector solo cuenta palabras; un modelo de embeddings también capta sinónimos.' },
    { titulo: 'La pregunta pasa por lo mismo', dur: 2.2, texto: d.vq.some(Boolean) ? 'La pregunta se convierte en un vector con la misma receta. Si se usaran recetas distintas, compararlos no tendría sentido.' : 'La pregunta se convierte con la misma receta, pero ninguna de sus palabras aparece en los documentos y su vector queda vacío.' },
    { titulo: 'Se buscan los trozos más parecidos', dur: 3, texto: d.elegidos.length ? `Se calcula el coseno entre la pregunta y cada trozo. Gana el ${d.max[1] + 1}, con ${num(d.max[0])}, y se ${d.elegidos.length > 1 ? `recuperan los ${d.elegidos.length} mejores` : 'recupera solo ese'}.` : 'Ningún trozo se parece a la pregunta, así que no se recupera nada. Saber que no hay respuesta también es un resultado.' },
    { titulo: 'Se monta el prompt', dur: 2.8, texto: 'El modelo recibe una instrucción, los trozos recuperados con su número y la pregunta. No se ha reentrenado nada: el conocimiento viaja en el texto.' },
    { titulo: 'El modelo responde y cita', dur: 2.6, texto: `${d.elegidos.length ? 'La cita permite comprobar de dónde sale cada dato. Si la búsqueda falla, la respuesta también fallará, y por eso se evalúan por separado.' : 'Con la instrucción adecuada, el modelo admite que no lo sabe en vez de inventarse una norma.'} En esta animación la respuesta está escrita de antemano.` },
  ],
  alto: (W) => (W < 560 ? 700 : 420),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, aw = est ? W - 4 : W * 0.5 - 14, alto = est ? 58 : 66, paso = alto + (est ? 7 : 10), y0 = 28;
    g.texto('Documentos troceados', 2, 10, { tam: 13, color: 'suave' });
    const p0 = tramo(f(0), 0.2, 0.9), pv = f(1), ps = tramo(f(3), 0, 0.7), pe = tramo(f(3), 0.7, 1);
    TROZOS.forEach(([doc, s], i) => {
      // Los trozos del mismo documento empiezan pegados y se separan.
      const junto = i > 0 && TROZOS[i - 1][0] === doc, y = y0 + i * paso - (junto ? (paso - alto + 2) * (1 - p0) : 0), si = d.elegidos.includes(i);
      const alfa = pe > 0 && !si ? 1 - 0.55 * pe : 1;
      g.caja(2, y, aw, alto, { relleno: 'panel', color: si && pe > 0.5 ? 'tinta' : 'linea', grosor: si && pe > 0.5 ? 2.5 : 1.5, alfa });
      if (si && pe > 0) g.caja(10, y + 8, 22, 20, { relleno: 'marcador', radio: 4, alfa: pe });
      g.texto(String(i + 1), 21, y + 18, { alin: 'center', peso: 700, tam: 14, alfa: alfa * p0, color: si && pe > 0.5 ? 'marcadorTinta' : 'tinta' });
      g.parrafo(s, 40, y + 18, aw - 50, { tam: est ? 13 : 14, interlinea: 16, alfa });
      // Vector como tira de casillas
      const cw = Math.min(9, (aw * 0.56) / VOCAB.length), yv = y + alto - 13;
      VOCAB.forEach((_, k) => { const a = turno(pv, i, 5, 0.6); const x = VECTORES[i][k]; g.caja(40 + k * cw, yv, cw - 1.5, 7, { relleno: x ? 'd1' : 'linea', radio: 1, alfa: a * alfa }); });
      if (ps > 0) {
        const bx = 40 + VOCAB.length * cw + 8, bw = aw - bx - 38;
        g.caja(bx, yv - 1, Math.max(2, bw * d.s[i] * ps), 9, { relleno: 'd4', radio: 2, alfa });
        g.texto(num(d.s[i]), aw - 6, yv + 3, { alin: 'right', tam: 13, peso: 600, alfa: alfa * ps });
      }
    });
    // Columna derecha (o parte de abajo): pregunta, prompt y respuesta
    const x = est ? 2 : W * 0.5 + 14, w = est ? W - 4 : W * 0.5 - 16, yb = est ? y0 + 5 * paso + 16 : 10;
    const p2 = tramo(f(2), 0, 0.5);
    g.texto('Pregunta', x, yb, { tam: 13, color: 'suave', alfa: p2 });
    g.caja(x, yb + 14, w, 52, { relleno: 'd4', alfaRelleno: 0.1, color: 'd4', grosor: 1.5, alfa: p2 });
    g.parrafo(d.q, x + 10, yb + 29, w - 20, { tam: est ? 13 : 14, peso: 600, interlinea: 15, alfa: p2 });
    const cw = Math.min(9, (w - 20) / VOCAB.length);
    VOCAB.forEach((_, k) => g.caja(x + 10 + k * cw, yb + 54, cw - 1.5, 7, { relleno: d.vq[k] ? 'd4' : 'linea', radio: 1, alfa: tramo(f(2), 0.4, 0.9) }));

    const p4 = tramo(f(4), 0, 0.3), yp = yb + 84, lineas = [];
    const o = { tam: 13, interlinea: 16 };
    lineas.push(['Responde solo con estos textos y cita el número.', 'tinta', -1]);
    d.elegidos.forEach((i) => lineas.push([`[${i + 1}] ${TROZOS[i][1]}`, 'tinta', i]));
    if (!d.elegidos.length) lineas.push(['(ningún trozo encontrado)', 'suave', -1]);
    lineas.push([`Pregunta: ${d.q}`, 'tinta', -1]);
    const altos = lineas.map(([s]) => g.partir(s, w - 20, o).length * 16 + 5), hp = altos.reduce((a, b) => a + b, 0) + 14;
    g.texto('Prompt', x, yp, { tam: 13, color: 'suave', alfa: p4 });
    g.caja(x, yp + 14, w, hp, { color: 'lineaFuerte', relleno: 'fondo', grosor: 1.5, alfa: p4 });
    let yy = yp + 30;
    lineas.forEach(([s, color, i], k) => {
      const a = turno(tramo(f(4), 0.2, 1), k, lineas.length), n = altos[k];
      if (i >= 0) g.caja(x + 4, yy - 9, w - 8, n - 3, { relleno: 'd1', alfaRelleno: 0.13, radio: 3, alfa: a });
      // El trozo elegido viaja desde su sitio hasta el prompt.
      if (i >= 0 && a > 0 && a < 1) g.caja(mezcla(2, x + 4, a), mezcla(y0 + i * paso, yy - 9, a), aw, mezcla(alto, n, a), { color: 'd1', grosor: 2, alfa: 1 - a * 0.5 });
      g.parrafo(s, x + 10, yy, w - 20, { ...o, color, alfa: a });
      yy += n;
    });
    const p5 = tramo(f(5), 0, 0.2), yr = yp + 14 + hp + 18;
    g.texto('Respuesta', x, yr, { tam: 13, color: 'suave', alfa: p5 });
    g.caja(x, yr + 12, w, 36, { relleno: 'd5', alfaRelleno: 0.14, color: 'd5', grosor: 1.5, alfa: p5 });
    g.texto(d.r.slice(0, Math.round(d.r.length * tramo(f(5), 0.2, 0.9))), x + 10, yr + 30, { tam: est ? 14 : 15, peso: 600 });
  },
};
