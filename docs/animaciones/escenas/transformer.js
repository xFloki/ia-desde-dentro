import { tramo, turno, azar, normal, softmax, punto } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

// Un bloque de transformer real pero diminuto: 4 tokens, vectores de 6 números y pesos al azar sin entrenar.
// Las predicciones finales están escritas a mano, porque un modelo sin entrenar no acertaría nada.
const FICHAS = ['La', 'luna', 'brilla', 'de'], SIGUE = ['luna', 'brilla', 'de', 'noche'], D = 6;
const r = azar(4), M = (a, b, e = 0.6) => [...Array(a)].map(() => [...Array(b)].map(() => normal(r) * e));
const mv = (m, v) => m.map((f) => punto(f, v)), mas = (a, b) => a.map((x, i) => x + b[i]);
const E = M(4, D, 0.7), Wq = M(D, D), Wk = M(D, D), Wv = M(D, D, 0.45), W1 = M(12, D), W2 = M(D, 12, 0.35);
const A = E.map((x, i) => softmax(E.slice(0, i + 1).map((y) => punto(mv(Wq, x), mv(Wk, y)) / Math.sqrt(D))));
const DA = A.map((a, i) => a.reduce((s, w, j) => mas(s, mv(Wv, E[j]).map((z) => z * w)), Array(D).fill(0)));
const X1 = E.map((x, i) => mas(x, DA[i])), DM = X1.map((x) => mv(W2, mv(W1, x).map((z) => Math.max(0, z)))), X2 = X1.map((x, i) => mas(x, DM[i]));

export default {
  titulo: 'Dentro de un transformer',
  entradilla: 'Qué le pasa a cada palabra desde que entra hasta que el modelo propone la siguiente.',
  descripcion: 'Cuatro palabras bajan en columnas por un bloque de transformer: se convierten en vectores, se mezclan en la atención, pasan por la red neuronal y cada una predice la palabra siguiente.',
  pasos: [
    { titulo: 'Cada token se vuelve un vector', dur: 2.2, texto: 'El token se busca en una tabla que da su vector, y se le añade información sobre su posición. Azul es positivo y rojo, negativo. A partir de aquí el modelo solo mueve números.' },
    { titulo: 'La atención mezcla columnas', dur: 3.2, texto: 'Es el único momento en que los tokens se comunican. Cada uno recoge información de los anteriores; cuanto más gruesa es la línea, más atención. Nadie puede mirar hacia la derecha.' },
    { titulo: 'El resultado se suma, no sustituye', dur: 2.4, texto: 'Lo que trae la atención se suma al vector que ya había. Ese camino directo (conexión residual) conserva lo aprendido antes y permite entrenar redes de muchas capas.' },
    { titulo: 'La red neuronal trabaja por separado', dur: 2.8, texto: 'Ahora cada columna pasa sola por la misma red neuronal, que transforma lo que ha reunido. También se suma al vector anterior.' },
    { titulo: 'El bloque se repite', dur: 2.4, texto: 'Atención y red neuronal forman un bloque. Un modelo grande encadena decenas de bloques iguales, cada uno con sus propios pesos. Antes de cada pieza los vectores se normalizan para que los números no se disparen.' },
    { titulo: 'Cada columna predice el siguiente token', dur: 2.4, texto: 'El último vector se compara con todo el vocabulario. Al entrenar se aprovechan las cuatro predicciones; al generar solo interesa la última. Los pesos de este ejemplo son al azar y las palabras finales están puestas a mano.' },
  ],
  alto: () => 440,
  dibujar(g, { W, f }) {
    const est = W < 560, mI = est ? 4 : 128, col = (W - mI - 4) / 4, X = (i) => mI + col * (i + 0.5), c = Math.min(est ? 11 : 17, (col - 8) / D);
    const Y = { ficha: 18, e: 58, at: 98, x1: 196, mlp: 236, x2: 304, rep: 338, sal: 404 };
    const vec = (v, i, y, a) => v.forEach((z, k) => {
      const x = X(i) + (k - D / 2) * c;
      g.caja(x, y - 10, c - 1.5, 20, { relleno: 'panel', color: 'linea', grosor: 0.75, radio: 2, alfa: a });
      g.caja(x, y - 10, c - 1.5, 20, { relleno: z < 0 ? 'd4' : 'd1', alfaRelleno: Math.min(0.95, Math.abs(z) / 1.6), radio: 2, alfa: a });
    });
    const rotulo = (s, y, a) => { if (!est) g.parrafo(s, 2, y - (g.partir(s, mI - 14, { tam: 13 }).length - 1) * 8, mI - 14, { tam: 13, color: 'suave', alfa: a, interlinea: 16 }); };
    const p0 = tramo(f(0), 0.3, 1), pa = tramo(f(1), 0, 0.8), p2 = tramo(f(2), 0.2, 1), pm = tramo(f(3), 0, 0.45), p3 = tramo(f(3), 0.55, 1), pr = tramo(f(4), 0, 0.6), ps = f(5);
    rotulo('Vectores', Y.e, p0); rotulo('Atención', (Y.at + Y.x1 - 24) / 2, tramo(f(1), 0, 0.3)); rotulo('Vector + atención', Y.x1, p2); rotulo('Red neuronal', Y.mlp + 14, pm); rotulo('Vector + red', Y.x2, p3); rotulo('Más bloques', Y.rep + 14, pr); rotulo('Siguiente token', Y.sal, tramo(ps, 0, 0.4));

    // Conexiones residuales, por la izquierda de cada columna
    for (let i = 0; i < 4; i++) {
      const lx = X(i) - (D / 2) * c - 5, via = (y1, y2, p) => p > 0 && g.camino([[lx, y1], [lx - 6, y1 + 6], [lx - 6, y1 + (y2 - y1) * p - 4]].concat(p >= 1 ? [[lx, y2]] : []), { color: 'd5', grosor: 2.5 });
      via(Y.e, Y.x1, tramo(f(2), 0, 0.4)); via(Y.x1, Y.x2, tramo(f(3), 0.4, 0.7));
      if (p2 > 0) g.linea(X(i), Y.x1 - 24, X(i), Y.x1 - 11, { color: 'd2', alfa: p2 });
      if (pm > 0) { g.linea(X(i), Y.x1 + 11, X(i), Y.mlp, { color: 'd2', alfa: pm }); }
      if (p3 > 0) g.linea(X(i), Y.mlp + 30, X(i), Y.x2 - 11, { color: 'd2', alfa: p3 });
    }
    if (pa > 0) {
      g.caja(mI, Y.at - 14, W - mI - 4, Y.x1 - 24 - Y.at + 14, { relleno: 'd2', alfaRelleno: 0.09, color: 'd2', grosor: 1.5, alfa: tramo(f(1), 0, 0.2) });
      for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) g.enlace(X(j), Y.at - 14, X(i), Y.x1 - 24, { vertical: true, color: 'd2', grosor: 1 + 7 * A[i][j], alfa: 0.35 + 0.5 * A[i][j], p: turno(pa, i, 4), punta: 'butt' });
    }
    FICHAS.forEach((t, i) => {
      const a = turno(tramo(f(0), 0, 0.4), i, 4);
      g.ficha(t, X(i) - Math.min(38, col / 2 - 4), Y.ficha - 14, Math.min(76, col - 8), 28, { alfa: a, peso: 600, tam: 15, color: 'd1' });
      vec(E[i], i, Y.e, turno(p0, i, 4)); vec(X1[i], i, Y.x1, turno(p2, i, 4));
      const w = Math.min(84, col - 14);
      if (pm > 0) { g.caja(X(i) - w / 2, Y.mlp, w, 30, { relleno: 'd2', alfaRelleno: 0.22, color: 'd2', grosor: 1.5, alfa: pm }); g.texto('red', X(i), Y.mlp + 15, { alin: 'center', tam: 13, alfa: pm }); }
      vec(X2[i], i, Y.x2, turno(p3, i, 4));
    });
    if (pr > 0) [0, 1].forEach((k) => g.caja(mI + k * 4, Y.rep - 8 + k * 9, W - mI - 4 - k * 8, 26, { relleno: 'panel', color: 'd2', grosor: 1.5, alfa: pr }));
    g.texto(est ? '× decenas de bloques' : 'atención + red neuronal, decenas de veces', mI + (W - mI) / 2, Y.rep + 14, { alin: 'center', tam: 14, peso: 600, alfa: pr });
    SIGUE.forEach((t, i) => {
      const a = turno(ps, i, 4), w = Math.min(80, col - 8), ult = i === 3;
      if (a > 0) { g.flecha(X(i), Y.rep + 30, X(i), Y.sal - 16, { color: 'd5', p: a, grosor: 2 }); nodo(g, t, X(i) - w / 2, Y.sal - 14, w, 30, { color: 'd5', alfa: a, activo: ult ? tramo(ps, 0.8, 1) : 0 }); }
    });
  },
};
