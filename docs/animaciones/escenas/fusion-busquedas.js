import { num, tramo, turno, mezcla } from '../nucleo/lienzo.js';

// Posiciones escritas a mano para una pregunta de soporte; la fusión (RRF) se calcula.
const DOCS = { a: 'Error E-204: tarjeta caducada', b: 'El banco rechaza el cobro', c: 'Lista de códigos de error', d: 'Cambiar la forma de pago', e: 'Historial de pedidos', f: 'Error E-240: sin conexión' };
const PALABRAS = ['a', 'c', 'f', 'e', 'd'], SENTIDO = ['b', 'd', 'a', 'e', 'c'], RELEVANTES = ['a', 'b'];
const RERANK = ['a', 'b', 'd', 'c', 'e', 'f'];

export default {
  titulo: 'Fusión de búsquedas',
  entradilla: 'Por qué los buenos buscadores combinan palabras exactas y significado.',
  descripcion: 'Dos listas de resultados, una por palabras y otra por significado, se funden en una sola según la posición que ocupa cada documento, y un modelo reordena los primeros.',
  controles: [{ id: 'k', etiqueta: 'Constante k', tipo: 'opciones', valor: '60', opciones: [['1', '1 (mandan los primeros)'], ['60', '60 (lo habitual)']] }],
  preparar({ k }) {
    k = +k;
    const s = Object.keys(DOCS).map((x) => { const i = PALABRAS.indexOf(x), j = SENTIDO.indexOf(x); return { x, i, j, s: (i < 0 ? 0 : 1 / (k + i + 1)) + (j < 0 ? 0 : 1 / (k + j + 1)) }; }).sort((a, b) => b.s - a.s);
    return { k, s, max: s[0].s };
  },
  pasos: (v, d) => [
    { titulo: 'Buscar por palabras', dur: 2, texto: 'La pregunta es «me sale E-204 al pagar». La búsqueda por palabras (BM25) clava el código exacto, pero no encuentra «El banco rechaza el cobro», que no comparte ninguna palabra con ella.' },
    { titulo: 'Buscar por significado', dur: 2, texto: 'Los embeddings sí entienden que va de cobros rechazados. A cambio, los códigos les dicen poco y la página del E-204 cae al tercer puesto. En amarillo, los dos documentos que de verdad responden.' },
    { titulo: 'Sumar puntuaciones no sirve', dur: 2, texto: 'BM25 da números como 12,4 y el coseno, como 0,83. No están en la misma escala. La solución más usada mira solo el puesto de cada documento en cada lista.' },
    { titulo: 'Cada puesto da puntos', dur: 3.4, texto: `En la fusión de rangos recíprocos (RRF), cada lista aporta 1 / (${d.k} + puesto). «${DOCS.a}» suma 1/${d.k + 1} + 1/${d.k + 3} = ${num(d.s.find((x) => x.x === 'a').s, d.k === 1 ? 2 : 4)}. Salir en las dos listas pesa mucho.` },
    { titulo: 'Un modelo reordena los primeros', dur: 2.6, texto: 'Por último, un reordenador lee la pregunta junto a cada candidato y los ordena mejor. Es más preciso y más lento, así que solo recibe los candidatos ya fusionados. Al modelo que responde le llegan los tres primeros. Las posiciones de este ejemplo están escritas a mano.' },
  ],
  alto: (W) => (W < 560 ? 580 : 340),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, h = est ? 40 : 38, sep = est ? 6 : 8, w = est ? (W - 10) / 2 : (W - 40) / 3;
    const xA = 2, xB = est ? W - w - 2 : W - w - 2, xC = est ? 2 : (W - w) / 2, wC = est ? W - 4 : w, y0 = 34, yC = est ? 34 + 5 * (h + sep) + 42 : 34;
    const p3 = f(3), p4 = f(4), q3 = tramo(p3, 0.15, 0.8), q4 = tramo(p4, 0.2, 0.8);
    const cab = (s, x, y, a) => g.texto(s, x, y, { tam: 13, color: 'suave', alfa: a });
    cab('Por palabras', xA, 14, tramo(f(0), 0, 0.3)); cab('Por significado', xB, 14, tramo(f(1), 0, 0.3));
    const fila = (x, y, ww, id, pos, a, marca) => {
      if (a <= 0) return;
      g.caja(x, y, ww, h, { relleno: 'panel', color: marca ? 'tinta' : 'linea', grosor: 1.5, alfa: a });
      g.caja(x + 5, y + h / 2 - 11, 22, 22, { relleno: marca ? 'marcador' : 'panel2', radio: 4, alfa: a });
      g.texto(String(pos), x + 16, y + h / 2, { alin: 'center', peso: 700, tam: 13, alfa: a, color: marca ? 'marcadorTinta' : 'tinta' });
      const e = { tam: est ? 12 : 13, peso: 500, alfa: a, interlinea: 14 }, ls = g.partir(DOCS[id], ww - 38, e);
      g.parrafo(DOCS[id], x + 33, y + h / 2 - (ls.length - 1) * 7, ww - 38, e);
    };
    const marcar = f(1) >= 0.9;
    const apagado = 1 - 0.45 * tramo(p3, 0.7, 1);
    PALABRAS.forEach((id, i) => fila(xA, y0 + i * (h + sep), w, id, i + 1, turno(f(0), i, 5) * apagado, marcar && RELEVANTES.includes(id)));
    SENTIDO.forEach((id, i) => fila(xB, y0 + i * (h + sep), w, id, i + 1, turno(f(1), i, 5) * apagado, marcar && RELEVANTES.includes(id)));
    // Escalas incompatibles
    const p2 = tramo(f(2), 0, 0.5) * (1 - tramo(p3, 0, 0.15));
    if (p2 > 0) {
      if (est) { g.texto('de 0 a lo que sea', xA, yC, { tam: 14, peso: 600, alfa: p2 }); g.texto('de −1 a 1', xB, yC, { tam: 14, peso: 600, alfa: p2 }); }
      else { const xm = W / 2; g.texto('12,4', xm - 48, 110, { alin: 'center', tam: 24, peso: 600, alfa: p2 }); g.texto('0,83', xm + 48, 110, { alin: 'center', tam: 24, peso: 600, alfa: p2 }); g.texto('+', xm, 110, { alin: 'center', tam: 24, alfa: p2, color: 'mal' }); g.linea(xm - 80, 110, xm - 80 + 160 * tramo(f(2), 0.5, 0.9), 110, { color: 'mal', grosor: 4, alfa: p2 }); g.texto('escalas distintas', xm, 146, { alin: 'center', color: 'suave', alfa: p2 }); }
    }
    if (p3 > 0) {
      cab(p4 > 0.4 ? 'Reordenadas por el modelo' : 'Lista fusionada', xC, yC - 20, tramo(p3, 0, 0.2));
      d.s.forEach((o, k) => {
        const fin = p4 > 0 ? RERANK.indexOf(o.x) : k, y = yC + mezcla(k, fin, q4) * (h + sep), a = tramo(p3, 0.05, 0.3), si = marcar && RELEVANTES.includes(o.x);
        // Los originales viajan desde cada lista hasta su puesto nuevo
        for (const [x0, pos] of [[xA, o.i], [xB, o.j]]) if (pos >= 0 && q3 > 0 && q3 < 1) g.caja(mezcla(x0, xC, q3), mezcla(y0 + pos * (h + sep), y, q3), mezcla(w, wC, q3), h, { color: 'd4', grosor: 2, alfa: 0.8 * (1 - q3 * 0.6) });
        fila(xC, y, wC, o.x, Math.round(mezcla(k, fin, q4)) + 1, q3 >= 1 ? 1 : tramo(q3, 0.7, 1) * a, si);
        if (est && q3 > 0) g.texto(num(o.s, d.k === 1 ? 2 : 4), xC + wC - 8, y + h / 2, { alin: 'right', tam: 13, peso: 600, alfa: tramo(p3, 0.8, 1) * (1 - q4) });
        else if (q3 > 0) g.caja(xC + 1, y + h - 5, (wC - 2) * (o.s / d.max) * tramo(p3, 0.8, 1), 4, { relleno: 'd5', radio: 2, alfa: 1 - q4 });
      });
      if (p4 > 0) { const n = 3; g.caja(xC - 5, yC - 5, wC + 10, n * (h + sep) + 3, { color: 'd2', grosor: 2.5, alfa: tramo(p4, 0, 0.2) }); }
    }
  },
};
