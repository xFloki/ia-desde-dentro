import { num, tramo, turno, softmax, punto, mezcla } from '../nucleo/lienzo.js';

// Vectores de juguete, elegidos a mano. Sus tres casillas significan: ser vivo, acción, estado.
// En un modelo real son cientos de números aprendidos y nadie decide qué significan.
const PALABRAS = ['El', 'gato', 'no', 'cruzó', 'porque', 'estaba', 'cansado'];
const Q = [[0.2, 0.1, 0.1], [0.6, 0.6, 1.0], [0.1, 1.5, 0.3], [2.4, 0.3, 0.2], [0.3, 1.6, 0.6], [2.0, 0.2, 0.9], [2.6, 0.2, 0.7]];
const K = [[0.3, 0.1, 0.1], [2.2, 0.3, 0.2], [0.1, 0.4, 0.3], [0.2, 2.1, 0.2], [0.1, 0.3, 0.4], [0.3, 0.6, 1.3], [0.6, 0.1, 1.6]];
const V = [[0.1, 0.0, 0.1], [1.0, 0.1, 0.0], [0.0, 0.2, 0.4], [0.1, 1.0, 0.1], [0.0, 0.2, 0.2], [0.1, 0.3, 0.7], [0.2, 0.0, 1.0]];
const N = PALABRAS.length, RAIZ = Math.sqrt(3);
const fila = (i) => {
  const s = K.map((k) => punto(Q[i], k) / RAIZ);
  return { s, a: [...softmax(s.slice(0, i + 1)), ...Array(N - i - 1).fill(0)] };
};

export default {
  titulo: 'Atención',
  entradilla: 'Cómo decide cada palabra a qué otras palabras de la frase tiene que mirar.',
  descripcion: 'La consulta de una palabra se compara con la clave de las anteriores, las puntuaciones se convierten en porcentajes y con ellos se mezclan los valores. Al final se ve la matriz de atención completa.',
  controles: [{ id: 'i', etiqueta: 'Palabra que mira', tipo: 'opciones', valor: '6', opciones: [3, 5, 6].map((i) => [String(i), PALABRAS[i]]) }],
  preparar({ i }) {
    i = +i;
    const { s, a } = fila(i), mezclado = [0, 1, 2].map((c) => V.reduce((t, v, j) => t + a[j] * v[c], 0));
    return { i, s, a, mezclado, orden: a.map((x, j) => [x, j]).sort((x, y) => y[0] - x[0]), matriz: PALABRAS.map((_, k) => fila(k).a) };
  },
  pasos: (v, { i, s, a, orden }) => {
    const [[m1, j1], [m2, j2]] = orden, q = PALABRAS[i];
    return [
      { titulo: 'Cada palabra lleva una clave', dur: 2, texto: 'La clave es un vector que anuncia qué ofrece la palabra. Aquí tiene tres casillas inventadas (ser vivo, acción y estado) para que se pueda seguir a ojo.' },
      { titulo: `«${q}» lanza su consulta`, dur: 2, texto: `La consulta dice qué está buscando. La de «${q}» tiene la primera casilla muy alta: busca a un ser vivo, alguien a quien referirse.` },
      { titulo: 'Se compara con todas las claves', dur: 3.6, texto: `Se multiplican casilla a casilla y se suman (producto escalar), y se divide entre √3 para que los números no crezcan con el tamaño del vector. Con «${PALABRAS[j1]}» sale ${num(s[j1])}. ${i < N - 1 ? 'Las palabras que vienen después están tapadas: al generar texto aún no existen.' : ''}` },
      { titulo: 'Las puntuaciones pasan a porcentajes', dur: 2.6, texto: `La función softmax reparte el 100 % de la atención y exagera las diferencias. «${PALABRAS[j1]}» se lleva el ${num(100 * m1, 0)} % y «${PALABRAS[j2]}», el ${num(100 * m2, 0)} %.` },
      { titulo: 'Se mezclan los valores', dur: 3, texto: `Cada palabra aporta otro vector, su valor, en proporción a su porcentaje. El resultado es una versión de «${q}» que ya lleva dentro información sobre «${PALABRAS[j1]}».` },
      { titulo: 'Todas las palabras lo hacen a la vez', dur: 3, texto: 'Cada fila es una palabra repartiendo su atención, y la señalada es la que acabamos de calcular. El triángulo vacío es el futuro, que no se puede mirar. Un transformer repite esto con muchas cabezas y muchas capas.' },
    ];
  },
  alto: () => 392,
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, { i } = d, sale = 1 - tramo(f(5), 0, 0.25), c = est ? 25 : 34, tc = est ? 11 : 13;
    if (sale > 0) {
      const y0 = 98, dy = 34, X = est ? { t: 2, k: 66, s: 160, a: 160, v: W - 3 * c - 2 } : { t: 4, k: 96, s: 262, a: 286, v: W - 3 * c - 4 };
      const pq = tramo(f(1), 0, 0.6), pv = tramo(f(4), 0, 0.3), anchoBarra = X.v - X.a - (est ? 8 : 24);
      const vector = (v, x, y, color, max, alfa, marca) => v.forEach((n, k) => {
        g.caja(x + k * c, y - 12, c - 2, 24, { relleno: 'panel', radio: 3, alfa });
        g.caja(x + k * c, y - 12, c - 2, 24, { relleno: color, alfaRelleno: 0.12 + 0.45 * Math.min(1, n / max), color: marca ? color : undefined, grosor: 1.5, radio: 3, alfa });
        g.texto(num(n, 1), x + k * c + c / 2 - 1, y, { alin: 'center', tam: tc, alfa });
      });
      // Consulta, arriba
      g.texto('Consulta', X.t, 24, { tam: 13, color: 'suave', alfa: sale * pq });
      vector(Q[i], X.k, mezcla(y0 + i * dy, 24, pq), 'd4', 2.6, sale * pq, true);
      const cab = (s, x, a, alin) => g.texto(s, x, 64, { tam: 13, color: 'suave', alfa: sale * a, alin });
      cab('Clave', X.k, tramo(f(0), 0, 0.5)); cab(est ? 'Atención' : 'Puntuación y atención', est ? X.a : X.s - 34, tramo(f(2), 0, 0.2)); cab('Valor', X.v, pv);

      for (let j = 0; j < N; j++) {
        const y = y0 + j * dy, tapada = j > i, a0 = turno(f(0), j, N) * sale, a = a0 * (tapada && f(2) > 0 ? 0.3 : 1);
        if (j === i && pq > 0) g.caja(X.t - 2, y - 14, est ? 60 : 84, 28, { relleno: 'marcador', radio: 4, alfa: sale * pq });
        g.texto(PALABRAS[j], X.t + 3, y, { peso: j === i ? 700 : 500, tam: est ? 14 : 16, alfa: a, color: j === i && pq > 0.5 ? 'marcadorTinta' : 'tinta' });
        vector(K[j], X.k, y, 'd1', 2.2, a);
        const ps = turno(f(2), j, i + 1, 0.2);
        if (tapada) { g.texto('tapada', X.a, y, { tam: 13, color: 'suave', alfa: sale * tramo(f(2), 0, 0.3) }); continue; }
        if (ps > 0 && ps < 1) g.flecha(X.k + 1.5 * c, 40, X.k + 1.5 * c, y - 14, { color: 'd4', p: ps, alfa: sale });
        const pa = tramo(f(3), 0.1, 0.9), x0 = est ? X.a : X.s + 22, L = est ? anchoBarra : anchoBarra - 0;
        if (!est) g.texto(num(d.s[j]), X.s + 4, y, { alin: 'right', tam: 14, alfa: ps * sale });
        else if (pa < 0.5) g.texto(num(d.s[j]), X.a, y, { tam: 14, alfa: ps * sale });
        const largo = Math.max(2, (est ? L : L - 46) * d.a[j] * pa);
        if (pa > 0) {
          g.caja(x0, y - (est ? 11 : 7), largo, est ? 22 : 14, { relleno: 'd2', radio: 3, alfa: sale * (est ? 0.45 : 1) });
          if (!est || pa >= 0.5) g.texto(`${num(100 * d.a[j], 0)} %`, est ? x0 + 6 : x0 + largo + 6, y, { tam: 13, peso: 600, alfa: sale * pa });
        }
        vector(V[j], X.v, y, 'd3', 1, sale * pv * mezcla(1, 0.25 + 0.75 * d.a[j] / d.orden[0][0], tramo(f(4), 0.3, 0.6)));
      }
      const pm = tramo(f(4), 0.6, 1), yr = y0 + N * dy + 18;
      if (pm > 0) {
        g.texto(est ? `Nuevo vector de «${PALABRAS[i]}»` : `Suma ponderada: el nuevo vector de «${PALABRAS[i]}»`, X.v - 12, yr, { alin: 'right', tam: est ? 13 : 14, peso: 600, alfa: sale * pm });
        g.linea(X.v, yr - 20, X.v + 3 * c, yr - 20, { color: 'lineaFuerte', alfa: sale * pm });
        vector(d.mezclado, X.v, mezcla(yr - 20, yr, pm), 'd5', 1, sale * pm, true);
      }
    }
    // Matriz completa
    const pm = tramo(f(5), 0.25, 0.5);
    if (pm > 0) {
      const lado = Math.min((W - 84 - 22) / N, 44), x0 = Math.max(78, (W - lado * N) / 2 - 10), y0 = 62;
      PALABRAS.forEach((p, k) => {
        g.texto(p, x0 - 8, y0 + (k + 0.5) * lado, { alin: 'right', tam: 14, alfa: pm, peso: k === i ? 700 : 450 });
        g.c.save(); g.c.translate(x0 + (k + 0.5) * lado, y0 - 10); g.c.rotate(-0.6); g.texto(p, 0, 0, { tam: 13, alfa: pm, girado: true }); g.c.restore();
        for (let j = 0; j < N; j++) {
          const x = x0 + j * lado, y = y0 + k * lado, pc = turno(tramo(f(5), 0.35, 1), k, N) * pm;
          if (j > k) { g.caja(x, y, lado - 2, lado - 2, { color: 'linea', raya: [3, 3], grosor: 1, radio: 3, alfa: pm }); continue; }
          g.caja(x, y, lado - 2, lado - 2, { relleno: 'panel', radio: 3, alfa: pm });
          g.caja(x, y, lado - 2, lado - 2, { relleno: 'd2', alfaRelleno: d.matriz[k][j], radio: 3, alfa: pc });
          g.texto(num(100 * d.matriz[k][j], 0), x + lado / 2 - 1, y + lado / 2 - 1, { alin: 'center', tam: 13, alfa: pc, color: !g.oscuro && d.matriz[k][j] > 0.75 ? 'fondo' : 'tinta' });
        }
      });
      g.caja(x0 - 3, y0 + i * lado - 3, lado * N + 4, lado + 4, { color: 'tinta', grosor: 2.5, alfa: tramo(f(5), 0.85, 1) });
      g.texto('Porcentaje de atención', x0 + (N * lado) / 2, y0 + N * lado + 16, { alin: 'center', tam: 13, color: 'suave', alfa: pm });
    }
  },
};
