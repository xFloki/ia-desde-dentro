import { num, tramo, turno, softmax } from '../nucleo/lienzo.js';

// Puntuaciones del repartidor escritas a mano; el softmax, la selección y las cuentas se calculan.
const FICHAS = ['El', 'gato', 'def', 'sumar', '3,14'], NE = 4;
const PUNTOS = [[2.2, 1.5, -0.5, 0.1], [2.6, 0.4, 0.2, -0.3], [-0.6, 0.6, 2.7, 1.0], [0.3, 0.2, 2.1, 1.9], [-0.8, 1.1, 0.7, 2.6]];

export default {
  titulo: 'Mezcla de expertos',
  entradilla: 'Cómo un modelo puede ser enorme y usar solo una parte en cada palabra.',
  descripcion: 'Cinco fichas llegan a un repartidor que puntúa cuatro redes expertas. Cada ficha se envía solo a las mejores y sus respuestas se combinan.',
  controles: [{ id: 'k', etiqueta: 'Expertos por ficha', tipo: 'opciones', valor: '2', opciones: [['1', '1'], ['2', '2']] }],
  preparar({ k }) {
    const p = PUNTOS.map((z) => softmax(z)), elige = p.map((q) => q.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, +k).map((x) => x[1]));
    const peso = p.map((q, i) => { const s = elige[i].reduce((t, e) => t + q[e], 0); return q.map((x, e) => (elige[i].includes(e) ? x / s : 0)); });
    return { k: +k, p, elige, peso, carga: [...Array(NE)].map((_, e) => elige.filter((x) => x.includes(e)).length) };
  },
  pasos: (v, d) => [
    { titulo: 'La red neuronal se divide en expertos', dur: 2, texto: 'En un transformer normal, todas las fichas pasan por la misma red. Aquí hay cuatro redes en su lugar. Un modelo real puede tener decenas o cientos en cada capa.' },
    { titulo: 'Un repartidor puntúa', dur: 2.6, texto: `Una capa muy pequeña mira cada ficha y reparte una probabilidad entre los expertos. Para «gato», el favorito es el 1 con un ${num(100 * d.p[1][0], 0)} %.` },
    { titulo: `Cada ficha va a ${d.k === 1 ? 'un experto' : 'dos expertos'}`, dur: 3, texto: `Solo se activan los mejor puntuados y el resto ni se calcula. Con ${d.k} de 4, cada ficha usa el ${25 * d.k} % de los pesos de los expertos.` },
    { titulo: 'Se combinan las respuestas', dur: 2.6, texto: d.k === 1 ? 'Con un solo experto por ficha, su respuesta pasa tal cual.' : `Cada respuesta cuenta según su probabilidad, reajustada para que sumen el 100 %. «gato» mezcla un ${num(100 * d.peso[1][0], 0)} % del experto 1 y un ${num(100 * d.peso[1][1], 0)} % del 2.` },
    { titulo: 'El reto es repartir bien', dur: 2.2, texto: `Aquí los expertos reciben ${d.carga.join(', ')} fichas. Si todas fueran al mismo, los demás no aprenderían, así que al entrenar se corrige el reparto. En la práctica los expertos rara vez tienen un tema tan claro como en este ejemplo.` },
  ],
  alto: (W) => (W < 560 ? 420 : 390),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, yf = (i) => 48 + i * 62, xF = 4, wF = est ? 58 : 80, xE = W * (est ? 0.6 : 0.52), wE = est ? 60 : 110, ye = (e) => 40 + e * 78, hE = 50, xS = W - (est ? 34 : 50);
    const p1 = f(1), p2 = f(2), p3 = tramo(f(3), 0, 0.7), p4 = tramo(f(4), 0, 0.5);
    g.texto('Fichas', xF, 14, { tam: 13, color: 'suave' }); g.texto('Expertos', xE + wE / 2, 14, { tam: 13, color: 'suave', alin: 'center' });
    if (p3 > 0) g.texto('Mezcla', xS + 14, 14, { tam: 13, color: 'suave', alin: 'center', alfa: p3 });
    FICHAS.forEach((_, i) => {
      for (let e = 0; e < NE; e++) {
        const si = d.elige[i].includes(e), a = turno(p1, i, 5) * (si ? 1 : 1 - tramo(p2, 0, 0.3));
        g.enlace(xF + wF, yf(i), xE, ye(e) + hE / 2, { color: 'd4', grosor: 1 + 7 * d.p[i][e], alfa: 0.55 * a, p: turno(p1, i, 5), punta: 'butt' });
        if (si && p2 > 0.3 && p2 < 1) {
          const q = turno(tramo(p2, 0.3, 1), i, 5), b = (t, a0, a1, a2, a3) => (1 - t) ** 3 * a0 + 3 * (1 - t) ** 2 * t * a1 + 3 * (1 - t) * t * t * a2 + t ** 3 * a3, x1 = xF + wF, x2 = xE, m = (x1 + x2) / 2;
          if (q > 0 && q < 1) g.circulo(b(q, x1, m, m, x2), b(q, yf(i), yf(i), ye(e) + hE / 2, ye(e) + hE / 2), 7, { relleno: 'd1', color: 'fondo' });
        }
        if (si && p3 > 0) g.enlace(xE + wE, ye(e) + hE / 2, xS, yf(i), { color: 'd2', grosor: 1 + 6 * d.peso[i][e], alfa: 0.6, p: p3, punta: 'butt' });
      }
    });
    for (let e = 0; e < NE; e++) {
      const uso = tramo(p2, 0.6, 1) * (d.carga[e] > 0 ? 1 : 0), a = turno(f(0), e, NE) * (p2 >= 1 && !d.carga[e] ? 0.4 : 1);
      g.caja(xE, ye(e), wE, hE, { relleno: 'panel', color: 'd2', grosor: 2, alfa: a }); g.caja(xE, ye(e), wE, hE, { relleno: 'd2', alfaRelleno: 0.2 * uso, alfa: a });
      g.texto(est ? `Red ${e + 1}` : `Experto ${e + 1}`, xE + wE / 2, ye(e) + (p4 > 0 ? 16 : hE / 2), { alin: 'center', peso: 600, tam: 15, alfa: a });
      for (let k = 0; k < d.carga[e]; k++) g.circulo(xE + wE / 2 + (k - (d.carga[e] - 1) / 2) * 12, ye(e) + 35, 4, { relleno: 'd1', alfa: p4 });
    }
    FICHAS.forEach((t, i) => {
      g.ficha(t, xF, yf(i) - 16, wF, 32, { alfa: turno(f(0), i, 5), peso: 600, color: 'd1', tam: est ? 14 : 16 });
      const top = d.elige[i][0];
      if (p1 > 0) { const s = `${num(100 * d.p[i][top], 0)} % al ${top + 1}`; g.texto(s, xF + wF / 2, yf(i) + 25, { alin: 'center', tam: 12, color: 'suave', alfa: turno(p1, i, 5) }); }
      if (p3 > 0) { let ac = 0; d.elige[i].forEach((e) => { const h = 32 * d.peso[i][e]; g.caja(xS, yf(i) - 16 + ac, 28, h - 1.5, { relleno: 'd5', alfaRelleno: 0.3 + 0.7 * d.peso[i][e], radio: 3, alfa: p3 }); ac += h; }); }
    });
    const act = (100 * d.k) / NE;
    g.texto(`Pesos de expertos en uso por ficha: ${act} %`, 4, H - 20, { peso: 600, tam: est ? 13 : 15, alfa: tramo(p2, 0.5, 1) });
  },
};
