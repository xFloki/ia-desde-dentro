import { num, tramo, limitar } from '../nucleo/lienzo.js';

const FICHAS = ['El', 'faro', 'avisa', 'a', 'los', 'barcos', 'de', 'noche'], N = FICHAS.length;
// Tamaño por ficha de un modelo con 32 capas, 8 grupos de claves y valores de 128 números y 2 bytes por número.
const BYTES = 2 * 32 * 8 * 128 * 2;
const miles = (n) => n.toLocaleString('es', { useGrouping: 'always' });

export default {
  titulo: 'La caché de claves y valores',
  entradilla: 'Por qué la primera palabra tarda y las siguientes salen deprisa.',
  descripcion: 'Una escalera de casillas muestra el trabajo de generar cada ficha. Sin caché se recalcula todo en cada paso; con caché solo se calcula la casilla nueva.',
  pasos: [
    { titulo: 'Cada ficha mira a todas las anteriores', dur: 2.4, texto: 'Para escribir la siguiente ficha, la atención necesita la clave y el valor de cada ficha previa. La duda es si hay que volver a calcularlos.' },
    { titulo: 'Sin caché se repite el trabajo', dur: 5, texto: 'Cada fila es un paso. En cada uno se recalculan las claves y valores de toda la frase, aunque las de «El» no hayan cambiado. En ocho pasos son 36 cálculos.' },
    { titulo: 'Con caché se guarda lo hecho', dur: 5, texto: 'Las claves y los valores de una ficha no dependen de las que vienen después, así que se guardan. En cada paso se calcula solo la ficha nueva y lo demás se lee. Son 8 cálculos.' },
    { titulo: 'La diferencia se dispara', dur: 2.6, texto: 'Para escribir 1000 fichas, sin caché son 500 500 cálculos y con caché, 1000. Por eso se nota una espera al principio, mientras se procesa la petición entera, y luego el texto fluye.' },
    { titulo: 'El precio es la memoria', dur: 2.6, texto: `Un modelo de 32 capas como el del dibujo guarda ${miles(BYTES / 1024)} KB por ficha. Con 8000 fichas son ${num((BYTES * 8000) / 1e9, 1)} GB por conversación, y por eso se investigan tantas formas de reducirla: compartir claves, comprimir o descartar.` },
  ],
  alto: (W) => (W < 560 ? 450 : 400),
  dibujar(g, { W, H, f }) {
    const est = W < 560, l = est ? Math.min(30, (W - 60) / N) : 36, x0 = est ? 2 : 8, y0 = 70, p0 = f(0), a4 = tramo(f(3), 0, 0.2), viva = 1 - a4;
    if (viva > 0) {
      const cache = f(2) > 0, s = cache ? f(2) * N : f(1) * N, filas = Math.min(N, Math.ceil(s)), nPasos = cache || f(1) > 0;
      for (let i = 0; i < N; i++) {
        g.c.save(); g.c.translate(x0 + (i + 0.45) * l, y0 - 12); g.c.rotate(-0.75);
        g.texto(FICHAS[i], 0, 0, { tam: est ? 13 : 15, peso: 600, alfa: tramo(p0, i * 0.06, 0.3 + i * 0.06) * viva, girado: true }); g.c.restore();
      }
      let calc = 0;
      for (let k = 0; k < N; k++) for (let j = 0; j <= k; j++) {
        const x = x0 + j * l, y = y0 + k * l, hecha = nPasos && k < filas, q = hecha ? (k === filas - 1 && s < N ? limitar((s - k) * (k + 1.5) - (cache ? 0 : j)) : 1) : 0, nueva = !cache || j === k;
        g.caja(x, y, l - 3, l - 3, { relleno: 'panel', color: 'linea', grosor: 1, radio: 3, alfa: (nPasos ? 1 : tramo(p0, 0.2 + k * 0.08, 0.45 + k * 0.08)) * viva });
        if (q > 0) {
          if (nueva) { calc += q >= 1 ? 1 : 0; g.caja(x, y, l - 3, l - 3, { relleno: 'd2', radio: 3, alfa: q * viva }); }
          else g.caja(x, y, l - 3, l - 3, { relleno: 'd3', alfaRelleno: 0.3, color: 'd3', grosor: 1.5, radio: 3, alfa: viva });
        }
      }
      if (nPasos && s < N) g.caja(x0 - 3, y0 + (filas - 1) * l - 3, l * filas + 3, l + 3, { color: 'tinta', grosor: 2.5, radio: 4, alfa: viva });
      if (!nPasos) { const y = y0 + 7 * l + l / 2 - 1; g.caja(x0 - 3, y0 + 7 * l - 3, l * 8 + 3, l + 3, { color: 'tinta', grosor: 2.5, radio: 4, alfa: tramo(p0, 0.8, 1) }); if (!est) g.texto('para escribir la novena, hacen falta las ocho', x0 + 8 * l + 14, y, { tam: 15, alfa: tramo(p0, 0.8, 1) }); }
      const xl = est ? x0 : x0 + N * l + 40, yl = est ? y0 + N * l + 26 : y0 + 30;
      if (nPasos) {
        g.texto(cache ? 'Con caché' : 'Sin caché', est ? xl : xl, yl, { tam: 18, peso: 700, alfa: viva });
        g.texto(`${calc} cálculos`, est ? xl + 110 : xl, est ? yl : yl + 32, { tam: est ? 18 : 28, peso: 600, alfa: viva });
        const y2 = est ? yl + 32 : yl + 78, x2 = est ? xl + 110 : xl;
        g.caja(xl, y2 - 9, 18, 18, { relleno: 'd2', radio: 3, alfa: viva }); g.texto('se calcula', xl + 26, y2, { alfa: viva });
        if (cache) { g.caja(x2, y2 - 9 + (est ? 0 : 28), 18, 18, { relleno: 'd3', alfaRelleno: 0.3, color: 'd3', grosor: 1.5, radio: 3, alfa: viva }); g.texto('se lee de la caché', x2 + 26, y2 + (est ? 0 : 28), { alfa: viva }); }
      }
    }
    if (a4 > 0) {
      const p4 = tramo(f(4), 0, 0.2), a = a4 * (1 - p4);
      // Curvas de coste
      if (a > 0) {
        const X = est ? 14 : 60, Y = H - 60, w = W - X - (est ? 14 : 130), h = Y - 40, q = tramo(f(3), 0.2, 1), ps = [];
        for (let i = 0; i <= 50 * q; i++) ps.push([X + (i / 50) * w, Y - (i / 50) ** 2 * h]);
        g.linea(X, Y, X + w, Y, { color: 'lineaFuerte', alfa: a }); g.texto('Cálculos de claves y valores', X, 14, { tam: 13, color: 'suave', alfa: a });
        g.texto('0', X, Y + 16, { tam: 13, color: 'suave', alfa: a }); g.texto('1000 fichas escritas', X + w, Y + 16, { alin: 'right', tam: 13, color: 'suave', alfa: a });
        g.camino(ps, { color: 'd2', grosor: 3, alfa: a }); g.linea(X, Y - 1, X + w * q, Y - 1 - 2, { color: 'd3', grosor: 4, alfa: a });
        const b = tramo(f(3), 0.85, 1) * a, xt = est ? X + w - 40 : X + w + 10, al = est ? 'right' : 'left';
        g.texto('500 500', xt, 42, { peso: 700, tam: 17, alfa: b, alin: al }); g.texto('sin caché', xt, 62, { tam: 14, color: 'suave', alfa: b, alin: al });
        g.texto('1000', est ? X + w : xt, Y - (est ? 40 : 34), { peso: 700, tam: 17, alfa: b, alin: al }); g.texto('con caché', est ? X + w : xt, Y - (est ? 20 : 14), { tam: 14, color: 'suave', alfa: b, alin: al });
      }
      if (p4 > 0) {
        const xs = [[1000, '1000 fichas'], [8000, '8000 fichas'], [32000, '32 000 fichas'], [128000, '128 000 fichas']], m = 17.5, xi = est ? 4 : 130, w = W - xi - 74;
        g.texto('Memoria de la caché para una conversación', 4, 20, { tam: 14, color: 'suave', alfa: p4 });
        xs.forEach(([n, s], i) => {
          const gb = (n * BYTES) / 1e9, y = 70 + i * (est ? 78 : 66), q = tramo(f(4), 0.2 + i * 0.1, 0.6 + i * 0.1);
          g.texto(s, 4, est ? y - 22 : y, { tam: 15, peso: 600, alfa: p4 });
          g.caja(xi, y - 11, Math.max(2, (gb / m) * w * q), 22, { relleno: 'd3', radio: 3, alfa: p4 }); g.texto(`${num(gb, 1)} GB`, xi + (gb / m) * w * q + 10, y, { peso: 600, alfa: q });
        });
      }
    }
  },
};
