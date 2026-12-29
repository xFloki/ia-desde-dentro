import { num, tramo, turno, azar, normal, softmax, punto } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

// Un bloque de transformer real pero diminuto: 4 tokens, vectores de 6 números y pesos al azar sin entrenar.
// Las predicciones finales están escritas a mano, porque un modelo sin entrenar no acertaría nada.
const FICHAS = [['La', 'Una'], ['luna', 'vela'], ['brilla', 'arde'], ['de', 'sin']], ULTIMA = ['noche', 'parar'], D = 6;
const r = azar(4), M = (a, b, e = 0.6) => [...Array(a)].map(() => [...Array(b)].map(() => normal(r) * e));
const mv = (m, v) => m.map((f) => punto(f, v)), mas = (a, b) => a.map((x, i) => x + b[i]);
const E = M(4, D, 0.7), Wq = M(D, D), Wk = M(D, D), Wv = M(D, D, 0.45), W1 = M(12, D), W2 = M(D, 12, 0.35), E2 = M(4, D, 0.7);
/** Pasa cuatro tokens por el bloque. at y red dicen si esas piezas están encendidas. */
const bloque = (tok, at, red) => {
  const e = tok.map((t, i) => (t ? E2 : E)[i]), A = e.map((x, i) => softmax(e.slice(0, i + 1).map((y) => punto(mv(Wq, x), mv(Wk, y)) / Math.sqrt(D))));
  const X1 = e.map((x, i) => (at ? mas(x, A[i].reduce((s, w, j) => mas(s, mv(Wv, e[j]).map((z) => z * w)), Array(D).fill(0))) : x));
  return { e, A, X1, X2: X1.map((x) => (red ? mas(x, mv(W2, mv(W1, x).map((z) => Math.max(0, z)))) : x)) };
};
const lista = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0]);

export default {
  titulo: 'Dentro de un transformer',
  entradilla: 'Qué le pasa a cada palabra desde que entra hasta que el modelo propone la siguiente.',
  descripcion: 'Cuatro palabras bajan en columnas por un bloque de transformer: se convierten en vectores, se mezclan en la atención, pasan por la red neuronal y cada una predice la palabra siguiente.',
  controles: [{ id: 'tok', tipo: 'libre', valor: [0, 0, 0, 0] }, { id: 'at', tipo: 'libre', valor: true }, { id: 'red', tipo: 'libre', valor: true }],
  reto: { texto: 'Cambia solo la primera palabra y consigue que, a la salida del bloque, ninguna de las otras tres columnas lo note.', bien: 'La atención es el único sitio donde las columnas se comunican. Con ella apagada, la red neuronal trabaja en cada columna por su cuenta y el cambio no sale de la primera.', solucion: { tok: [1, 0, 0, 0], at: false }, paso: 4, logrado: (v, d) => v.tok.join('') === '1000' && d.nota2.join('') === 'truefalsefalsefalse' },
  preparar({ tok, at, red }) {
    // Se compara con la frase de partida para saber a qué columnas ha llegado el cambio.
    const b = bloque(tok, at, red), o = bloque([0, 0, 0, 0], at, red), dif = (x, y) => x.map((z, i) => z.some((n, k) => Math.abs(n - y[i][k]) > 1e-9));
    return { ...b, ps: FICHAS.map((p, i) => p[tok[i]]), notaE: dif(b.e, o.e), nota1: dif(b.X1, o.X1), nota2: dif(b.X2, o.X2), at, red };
  },
  pasos: (v, d) => {
    const hay = d.notaE.some(Boolean), llega = d.ps.filter((_, i) => d.nota2[i]).map((x) => `«${x}»`), aviso = hay ? ` En amarillo, las columnas a las que ha llegado tu cambio: ${lista(llega)}.` : '';
    return [
      { titulo: 'Cada token se vuelve un vector', dur: 2.2, texto: 'El token se busca en una tabla que da su vector, y se le añade información sobre su posición. Azul es positivo y rojo, negativo. A partir de aquí el modelo solo mueve números.', pista: 'Toca una palabra para cambiarla por otra.' },
      { titulo: 'La atención mezcla columnas', dur: 3.2, texto: d.at ? 'Es el único momento en que los tokens se comunican. Cada uno recoge información de los anteriores; cuanto más gruesa es la línea, más atención. Nadie puede mirar hacia la derecha.' : 'Aquí está apagada. Era el único momento en que los tokens se comunicaban, así que ahora ninguna columna sabe qué hay en las demás.', pista: 'Toca la atención para apagarla o encenderla.' },
      { titulo: 'El resultado se suma, no sustituye', dur: 2.4, texto: d.at ? `Lo que trae la atención se suma al vector que ya había. Ese camino directo (conexión residual) conserva lo aprendido antes y permite entrenar redes de muchas capas.` : 'Con la atención apagada no hay nada que sumar, pero el vector no se pierde: pasa entero por el camino directo (conexión residual).', pista: 'Cambia una palabra y mira hasta qué columnas llega el cambio.' },
      { titulo: 'La red neuronal trabaja por separado', dur: 2.8, texto: (d.red ? 'Ahora cada columna pasa sola por la misma red neuronal, que transforma lo que ha reunido. También se suma al vector anterior.' : 'La red está apagada en las cuatro columnas, porque es la misma. El vector baja por el camino directo sin cambiar.') + aviso, pista: 'Toca palabras o piezas y mira a qué columnas llega el cambio.' },
      { titulo: 'El bloque se repite', dur: 2.4, texto: 'Atención y red neuronal forman un bloque. Un modelo grande encadena decenas de bloques iguales, cada uno con sus propios pesos. Antes de cada pieza los vectores se normalizan para que los números no se disparen.' },
      { titulo: 'Cada columna predice el siguiente token', dur: 2.4, texto: 'El último vector se compara con todo el vocabulario. Al entrenar se aprovechan las cuatro predicciones; al generar solo interesa la última. Los pesos de este ejemplo son al azar y las palabras finales están puestas a mano.' },
    ];
  },
  alto: () => 440,
  dibujar(g, { W, f, d }) {
    const est = W < 560, { A, at, red } = d, mI = est ? 8 : 128, col = (W - mI - 4) / 4, X = (i) => mI + col * (i + 0.5), c = Math.min(est ? 9.5 : 17, (col - 14) / D);
    const Y = { ficha: 20, e: 62, at: 100, x1: 196, mlp: 236, x2: 304, rep: 338, sal: 404 };
    const vec = (v, i, y, a, cambia, nota) => {
      const w = D * c;
      if (cambia) g.caja(X(i) - w / 2 - 4, y - 14, w + 6.5, 28, { relleno: 'marcador', radio: 4, alfa: a });
      v.forEach((z, k) => {
        const x = X(i) + (k - D / 2) * c;
        g.caja(x, y - 10, c - 1.5, 20, { relleno: 'panel', color: 'linea', grosor: 0.75, radio: 2, alfa: a });
        g.caja(x, y - 10, c - 1.5, 20, { relleno: z < 0 ? 'd4' : 'd1', alfaRelleno: Math.min(0.95, Math.abs(z) / 1.6), radio: 2, alfa: a });
      });
      if (a === 1) g.nota(X(i) - w / 2 - 4, y - 14, w + 6, 28, `${nota} ${v.map((z) => num(z, 1)).join('; ')}`);
    };
    const rotulo = (s, y, a) => { if (!est) g.parrafo(s, 2, y - (g.partir(s, mI - 14, { tam: 13 }).length - 1) * 8, mI - 14, { tam: 13, color: 'suave', alfa: a, interlinea: 16 }); };
    const p0 = tramo(f(0), 0.3, 1), pa = tramo(f(1), 0, 0.8), p2 = tramo(f(2), 0.2, 1), pm = tramo(f(3), 0, 0.45), p3 = tramo(f(3), 0.55, 1), pr = tramo(f(4), 0, 0.6), ps = f(5);
    rotulo('Vectores', Y.e, p0); rotulo('Atención', (Y.at + Y.x1 - 24) / 2, tramo(f(1), 0, 0.3)); rotulo('Vector + atención', Y.x1, p2); rotulo('Red neuronal', Y.mlp + 14, pm); rotulo('Vector + red', Y.x2, p3); rotulo('Más bloques', Y.rep + 14, pr); rotulo('Siguiente token', Y.sal, tramo(ps, 0, 0.4));

    // Sitio de lo que falta por llegar, para ver el recorrido entero desde el principio
    if (!est) {
      const hueco = (x, y, w, h, p) => p < 1 && g.caja(x, y, w, h, { color: 'linea', raya: [4, 5], grosor: 1.5, alfa: (1 - p) * tramo(f(0), 0.2, 0.6) });
      hueco(mI, Y.at - 14, W - mI - 4, Y.x1 - 10 - Y.at, tramo(f(1), 0, 0.2)); hueco(mI, Y.rep - 8, W - mI - 4, 35, pr);
      for (let i = 0; i < 4; i++) { hueco(X(i) - D * c / 2, Y.x1 - 10, D * c - 1.5, 20, p2); hueco(X(i) - 42, Y.mlp, 84, 30, pm); hueco(X(i) - D * c / 2, Y.x2 - 10, D * c - 1.5, 20, p3); hueco(X(i) - 40, Y.sal - 14, 80, 30, tramo(ps, 0, 0.4)); }
    }
    // Conexiones residuales, por la izquierda de cada columna
    for (let i = 0; i < 4; i++) {
      const lx = X(i) - (D / 2) * c - 5, via = (y1, y2, p) => p > 0 && g.camino([[lx, y1], [lx - 6, y1 + 6], [lx - 6, y1 + (y2 - y1) * p - 4]].concat(p >= 1 ? [[lx, y2]] : []), { color: 'd5', grosor: 2.5 });
      via(Y.e, Y.x1, tramo(f(2), 0, 0.4)); via(Y.x1, Y.x2, tramo(f(3), 0.4, 0.7));
      if (p2 > 0 && at) g.linea(X(i), Y.x1 - 24, X(i), Y.x1 - 11, { color: 'd2', alfa: p2 });
      if (pm > 0 && red) { g.linea(X(i), Y.x1 + 11, X(i), Y.mlp, { color: 'd2', alfa: pm }); }
      if (p3 > 0 && red) g.linea(X(i), Y.mlp + 30, X(i), Y.x2 - 11, { color: 'd2', alfa: p3 });
    }
    if (pa > 0) {
      g.caja(mI, Y.at - 14, W - mI - 4, Y.x1 - 24 - Y.at + 14, { relleno: 'd2', alfaRelleno: at ? 0.09 : 0, color: at ? 'd2' : 'lineaFuerte', raya: at ? [] : [6, 5], grosor: 1.5, alfa: tramo(f(1), 0, 0.2) });
      if (!at) g.texto('Atención apagada', mI + (W - mI) / 2, (Y.at + Y.x1) / 2 - 19, { alin: 'center', tam: 15, peso: 600, color: 'suave', halo: true, alfa: pa });
      if (f(1) === 1) g.zona(mI, Y.at - 14, W - mI - 4, Y.x1 - 10 - Y.at, 'at', !at, { etiqueta: at ? 'Atención encendida. Apagarla' : 'Atención apagada. Encenderla', puesto: at });
      if (at) for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) g.enlace(X(j), Y.at - 14, X(i), Y.x1 - 24, { vertical: true, color: 'd2', grosor: 1 + 7 * A[i][j], alfa: 0.35 + 0.5 * A[i][j], p: turno(pa, i, 4), punta: 'butt' });
    }
    d.ps.forEach((t, i) => {
      const a = turno(tramo(f(0), 0, 0.4), i, 4);
      g.ficha(t, X(i) - Math.min(38, col / 2 - 4), Y.ficha - 16, Math.min(76, col - 8), 32, { alfa: a, peso: 600, tam: 15, color: 'd1' });
      if (f(0) === 1) g.zona(X(i) - Math.min(38, col / 2 - 4), Y.ficha - 16, Math.min(76, col - 8), 32, 'tok', (z) => z.map((x, j) => (j === i ? 1 - x : x)), { etiqueta: `«${t}». Cambiarla por «${FICHAS[i].find((x) => x !== t)}»` });
      vec(d.e[i], i, Y.e, turno(p0, i, 4), d.notaE[i], `Vector de «${t}»:`);
      vec(d.X1[i], i, Y.x1, turno(p2, i, 4), d.nota1[i], `${at ? `«${t}» ha atendido a ${lista(A[i].map((x, j) => `${d.ps[j]} (${num(100 * x, 0)} %)`))}. Queda` : `«${t}» sigue igual:`}`);
      const w = Math.min(84, col - 14);
      if (pm > 0) { g.caja(X(i) - w / 2, Y.mlp, w, 30, { relleno: 'd2', alfaRelleno: red ? 0.22 : 0, color: red ? 'd2' : 'lineaFuerte', raya: red ? [] : [5, 4], grosor: 1.5, alfa: pm }); g.texto(red ? 'red' : 'apagada', X(i), Y.mlp + 15, { alin: 'center', tam: 13, color: red ? 'tinta' : 'suave', alfa: pm }); }
      if (f(3) === 1) g.zona(X(i) - w / 2, Y.mlp - 1, w, 32, 'red', !red, { etiqueta: red ? 'Red neuronal encendida. Apagarla' : 'Red neuronal apagada. Encenderla', puesto: red });
      vec(d.X2[i], i, Y.x2, turno(p3, i, 4), d.nota2[i], `Salida del bloque para «${t}»:`);
    });
    if (pr > 0) [0, 1].forEach((k) => g.caja(mI + k * 4, Y.rep - 8 + k * 9, W - mI - 4 - k * 8, 26, { relleno: 'panel', color: 'd2', grosor: 1.5, alfa: pr }));
    g.texto(est ? '× decenas de bloques' : 'atención + red neuronal, decenas de veces', mI + (W - mI) / 2, Y.rep + 14, { alin: 'center', tam: 14, peso: 600, alfa: pr });
    [...d.ps.slice(1), ULTIMA[FICHAS[3].indexOf(d.ps[3])]].forEach((t, i) => {
      const a = turno(ps, i, 4), w = Math.min(80, col - 8), ult = i === 3;
      if (a > 0) { g.flecha(X(i), Y.rep + 30, X(i), Y.sal - 16, { color: 'd5', p: a, grosor: 2 }); nodo(g, t, X(i) - w / 2, Y.sal - 14, w, 30, { color: 'd5', alfa: a, activo: ult ? tramo(ps, 0.8, 1) : 0 }); }
    });
  },
};
