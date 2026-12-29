import { tramo, turno, limitar } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

const CIFRAS = [8, 6, 5, 2, 3, 0], N = CIFRAS.length, SUMA = CIFRAS.reduce((a, b) => a + b, 0);
// Cada parcial se calcula a partir del anterior. Si un paso falla, los siguientes son correctos sobre un dato malo.
const cadena = (fallo) => { let p = 0; return CIFRAS.map((c, i) => (p = (p + c + (i === fallo ? 1 : 0)) % 10)); };
const BIEN = cadena(-1);
// Acierto medido en modulos/23-razonamiento/paso_a_paso.py
const MEDIDO = [['300', 11, 100], ['3000', 9, 100], ['30 000', 10, 100]];
const pct = (p, n) => Math.round(100 * p ** n);

export default {
  titulo: 'Pensar paso a paso',
  entradilla: 'Por qué un modelo acierta más si escribe los pasos antes de contestar.',
  descripcion: 'Una red suma seis cifras y da la última del resultado. De golpe acierta como al azar. Si escribe cada resultado parcial y se apoya en él, acierta siempre, aunque un error en un paso estropea todos los siguientes.',
  controles: [{ id: 'fallo', etiqueta: 'Paso que falla al final', tipo: 'opciones', valor: '1', opciones: [['1', 'El segundo'], ['3', 'El cuarto'], ['5', 'El último'], ['-1', 'Ninguno']] }],
  preparar: ({ fallo }) => ({ fallo: +fallo, mala: cadena(+fallo) }),
  pasos: (v, d) => [
    { titulo: 'Una suma sencilla', dur: 2.4, texto: `Hay que sumar seis cifras y decir solo la última del resultado. Suman ${SUMA}, así que la respuesta es ${SUMA % 10}.` },
    { titulo: 'De golpe no lo consigue', dur: 3, texto: 'Una red recibe las seis cifras a la vez y tiene que contestar en una sola pasada. Tras ver 30 000 ejemplos acierta el 10 %, lo mismo que eligiendo al azar.' },
    { titulo: 'Paso a paso, cada cuenta es fácil', dur: 6.5, texto: `Ahora la red recibe el último parcial y una cifra, y escribe el parcial siguiente: ${BIEN.join(', ')}. Es la misma red seis veces, y cada resultado escrito le sirve de apunte.` },
    { titulo: 'La diferencia es enorme', dur: 2.8, texto: 'La que escribe los pasos acierta el 100 % con solo 300 ejemplos. Las dos se entrenan durante las mismas iteraciones. Es un experimento pequeño, y puedes repetirlo con el código de este módulo.' },
    { titulo: 'Un error se arrastra', dur: 5, texto: d.fallo < 0 ? 'Sin fallos, la cadena llega bien. Elige un paso para que falle y mira qué ocurre con los demás.' : `Aquí el paso ${d.fallo + 1} se equivoca por uno${d.fallo < N - 1 ? ' y los demás, aunque sumen bien, parten de un dato malo' : ' y ya no queda ninguno que lo compruebe'}. Con un 5 % de fallos por paso, una cadena de 6 acierta el ${pct(0.95, 6)} %, y una de 30, el ${pct(0.95, 30)} %.` },
  ],
  alto: (W) => (W < 560 ? 350 : 340),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, izq = est ? 0 : 96, paso = Math.min(100, (W - izq) / N), l = est ? 40 : 48, X = (i) => izq + (i + 0.5) * paso;
    const graf = f(3) > 0 && f(4) === 0 ? tramo(f(3), 0, 0.2) : f(4) > 0 ? 1 - tramo(f(4), 0, 0.12) : 0, viva = 1 - graf;
    const yC = est ? 44 : 30, yR = yC + 100, yP = yR + 100;
    if (viva > 0) {
      if (est) g.texto('Cifras', 4, 10, { tam: 13, color: 'suave', alfa: viva }); else g.texto('Cifras', 4, yC, { tam: 15, color: 'suave', alfa: viva });
      CIFRAS.forEach((c, i) => g.ficha(String(c), X(i) - l / 2, yC - l / 2, l, l, { color: 'd1', grosor: 2, tam: 20, peso: 600, alfa: turno(f(0), i, N) * viva }));
      if (f(1) === 0) g.texto(`${CIFRAS.join(' + ')} = ${SUMA}`, W / 2, yR - 10, { alin: 'center', tam: est ? 20 : 26, peso: 600, alfa: tramo(f(0), 0.5, 0.8) });
      if (f(1) === 0) { const s = tramo(f(0), 0.75, 1); g.texto('Última cifra:', W / 2 + 14, yR + 48, { alin: 'right', tam: 17, color: 'suave', alfa: s }); g.ficha(String(SUMA % 10), W / 2 + 28, yR + 48 - l / 2, l, l, { color: 'd5', grosor: 2.5, tam: 20, peso: 700, alfa: s }); }
    }
    if (f(1) > 0 && f(2) < 0.12) {
      const a = 1 - tramo(f(2), 0, 0.1), q = tramo(f(1), 0.05, 0.4), m = izq + (N * paso) / 2, w = est ? 150 : 190;
      CIFRAS.forEach((_, i) => g.enlace(X(i), yC + l / 2, m + (i - 2.5) * 16, yR - 24, { vertical: true, color: 'd1', p: q, alfa: a }));
      nodo(g, 'Red, una pasada', m - w / 2, yR - 24, w, 48, { color: 'd2', alfa: a });
      g.flecha(m, yR + 26, m, yP - 28, { color: 'd2', p: tramo(f(1), 0.45, 0.65), alfa: a });
      const b = tramo(f(1), 0.65, 1) * a;
      g.ficha('?', m - l / 2, yP - l / 2, l, l, { color: 'mal', grosor: 2.5, tam: 22, peso: 700, alfa: b });
      g.texto('Acierta el 10 %, como al azar', m, yP + 48, { alin: 'center', tam: 16, peso: 600, alfa: b });
    }
    const ult = f(4) > 0, av = ult ? tramo(f(4), 0.12, 0.2) * 0 + limitar((f(4) - 0.12) / 0.8) * N : limitar((f(2) - 0.12) / 0.86) * N;
    if ((f(2) > 0.1 || ult) && viva > 0) {
      const R = ult ? d.mala : BIEN, wR = est ? 44 : 58, a0 = viva * (ult ? 1 : tramo(f(2), 0.1, 0.16));
      if (!est) { g.texto('Red', 4, yR, { tam: 15, color: 'suave', alfa: a0 }); g.texto('Escrito', 4, yP, { tam: 15, color: 'suave', alfa: a0 }); } else g.texto('Escrito', 4, yP + 34, { tam: 13, color: 'suave', alfa: a0 });
      for (let i = 0; i < N; i++) {
        const q = limitar(av - i); if (q <= 0) continue;
        const act = q < 1 ? 1 : 0, mal = R[i] !== BIEN[i], b = tramo(q, 0.6, 0.9) * viva;
        if (i) g.enlace(X(i - 1) + l / 2, yP, X(i) - wR / 2 + 6, yR + 20, { color: R[i - 1] !== BIEN[i - 1] ? 'mal' : 'd5', grosor: 2.5, p: tramo(q, 0, 0.4), alfa: viva });
        g.flecha(X(i), yC + l / 2 + 2, X(i), yR - 22, { color: 'd1', p: tramo(q, 0, 0.4), alfa: viva });
        nodo(g, i === d.fallo && ult ? 'falla' : 'red', X(i) - wR / 2, yR - 20, wR, 40, { color: i === d.fallo && ult ? 'mal' : 'd2', activo: act, alfa: viva * tramo(q, 0.2, 0.45), tam: est ? 14 : 15 });
        g.flecha(X(i), yR + 22, X(i), yP - l / 2 - 2, { color: 'd2', p: tramo(q, 0.45, 0.7), alfa: viva });
        g.caja(X(i) - l / 2, yP - l / 2, l, l, { relleno: 'panel', color: mal ? 'mal' : 'd5', grosor: i === N - 1 ? 3.5 : 2, alfa: b });
        g.caja(X(i) - l / 2, yP - l / 2, l, l, { relleno: mal ? 'mal' : 'd5', alfaRelleno: 0.18, alfa: b });
        g.texto(String(R[i]), X(i), yP, { alin: 'center', tam: 20, peso: 700, alfa: b });
      }
      const fin = tramo(av, N - 0.2, N) * viva, ok = R[N - 1] === BIEN[N - 1];
      g.texto(`Respuesta: ${R[N - 1]}. ${ok ? 'Correcta' : `Tenía que ser ${BIEN[N - 1]}`}`, izq + N * paso - 4, yP + (est ? 72 : 56), { alin: 'right', tam: 17, peso: 600, alfa: fin });
    }
    if (graf > 0) {
      const xi = est ? 8 : 130, w = W - xi - 66;
      g.texto('Aciertos según los ejemplos vistos', 4, 12, { tam: 14, color: 'suave', alfa: graf });
      MEDIDO.forEach(([n, a, b], i) => {
        const y = est ? 72 + i * 98 : 62 + i * 88, q = tramo(f(3), 0.15 + i * 0.12, 0.6 + i * 0.12);
        g.texto(`${n} ejemplos`, 4, est ? y - 25 : y + 15, { tam: 15, peso: 600, alfa: graf });
        [[a, 'd1', 'de golpe'], [b, 'd5', 'paso a paso']].forEach(([z, c, s], k) => {
          const yy = y + k * 30; g.caja(xi, yy - 11, (z / 100) * w * q, 22, { relleno: c, radio: 3, alfa: graf });
          g.texto(`${z} %`, xi + (z / 100) * w * q + 8, yy, { peso: 700, tam: 16, alfa: q * graf });
          if (k === 0) g.texto(s, xi + (z / 100) * w * q + 58, yy, { tam: 14, color: 'suave', alfa: q * graf });
          else g.texto(s, xi + 10, yy, { tam: 14, peso: 600, color: 'fondo', alfa: q * graf });
        });
      });
    }
  },
};
