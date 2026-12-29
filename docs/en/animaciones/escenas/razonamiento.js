import { tramo, turno, limitar, num } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

const INICIO = [8, 6, 5, 2, 3, 0], N = INICIO.length, LARGA = 30;
// Cada parcial se calcula a partir del anterior. Si un paso falla (+1 o −1), los siguientes suman bien sobre un dato malo.
const cadena = (cifras, errores) => { let p = 0; return cifras.map((c, i) => { const suma = p + c, antes = p; p = (suma + errores[i] + 10) % 10; return { antes, suma, sale: p }; }); };
// Acierto medido en modulos/23-razonamiento/paso_a_paso.py
const MEDIDO = [['300', 11, 100], ['3000', 9, 100], ['30 000', 10, 100]];
const pct = (p, n) => { const x = Math.round(100 * p ** n); return x ? `${x}%` : 'less than 1%'; };
const ORD = ['1', '2', '3', '4', '5', '6'], lista = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0]), signo = (e) => (e > 0 ? '+1' : '−1');

export default {
  titulo: 'Thinking step by step',
  entradilla: 'Why a model is right more often if it writes the steps before answering.',
  descripcion: 'A network adds six digits and gives the last one of the result. In one go it does no better than chance. If it writes each partial result and leans on it, it is always right, although a mistake in one step spoils all the following ones.',
  // errores: 0 si el paso va bien, 1 si se pasa por uno, −1 si se queda corto. fallo: porcentaje de fallos por paso.
  controles: [{ id: 'cifras', tipo: 'libre', valor: INICIO }, { id: 'errores', tipo: 'libre', valor: [0, 1, 0, 0, 0, 0] }, { id: 'fallo', tipo: 'libre', valor: 5 }],
  reto: { texto: 'Make at least two steps fail and, even so, get the final answer to come out right.', bien: 'One error up and another down cancel out. A correct answer does not prove that the steps are correct, and that is why the reasoning is checked too.', solucion: { errores: [0, 1, 0, 0, -1, 0] }, paso: 5, logrado: (v, d) => d.F.length > 1 && d.ok },
  preparar({ cifras, errores, fallo }) {
    const bien = cadena(cifras, Array(N).fill(0)), mala = cadena(cifras, errores), F = errores.flatMap((e, i) => (e ? [i] : []));
    return { cifras, errores, fallo, bien, mala, F, suma: cifras.reduce((a, b) => a + b, 0), ok: bien[N - 1].sale === mala[N - 1].sale };
  },
  pasos: (v, { suma, bien, F, ok, fallo }) => {
    const q = 1 - fallo / 100, sigue = `With ${fallo}% failures per step, a chain of 6 arrives without any ${pct(q, 6)} of the time, and one of 30, ${pct(q, LARGA)}.`;
    const que = !F.length ? 'Without failures, the chain arrives safely.' : F.length === 1 ? `Here step ${ORD[F[0]]} is off by one${F[0] < N - 1 ? ' and the others, although they add up correctly, start from bad data' : ' and there is none left to check it'}.`
      : ok ? `Steps ${lista(F.map((i) => ORD[i]))} fail, but their errors cancel out and the answer comes out right by chance.` : `Steps ${lista(F.map((i) => ORD[i]))} fail, and their errors do not cancel out.`;
    return [
      { titulo: 'A simple sum', dur: 2.4, texto: `Six digits have to be added and only the last one of the result given. They add up to ${suma}, so the answer is ${suma % 10}.`, pista: 'Tap a digit to change it.' },
      { titulo: 'In one go it can\'t do it', dur: 3, texto: 'A network receives the six digits at once and has to answer in a single pass. After seeing 30,000 examples it is right 10% of the time, the same as choosing at random.' },
      { titulo: 'Step by step, each sum is easy', dur: 6.5, texto: `Now the network receives the last partial result and one digit, and writes the next partial result: ${bien.map((x) => x.sale).join(', ')}. It is the same network six times, and each written result serves as its notes.`, pista: 'Tap a digit: only the partial results after it change.' },
      { titulo: 'The difference is enormous', dur: 2.8, texto: 'The one that writes the steps gets 100% right with only 300 examples. Both are trained for the same number of iterations. It is a small experiment, and you can repeat it with the code in this module.' },
      { titulo: 'An error is carried along', dur: 5, texto: `${que} ${sigue}`, pista: 'Tap a network to make it wrong. Drag the bar to change the failures per step.' },
    ];
  },
  alto: () => 452,
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, izq = est ? 0 : 80, paso = (W - izq) / N, l = est ? 40 : 52, X = (i) => izq + (i + 0.5) * paso, ult = f(4) > 0;
    const graf = f(3) > 0 && !ult ? tramo(f(3), 0, 0.2) : ult ? 1 - tramo(f(4), 0, 0.12) : 0, viva = 1 - graf;
    const yC = est ? 44 : ult ? 30 : 42, dy = ult ? 86 : est ? 112 : 130, yR = yC + dy, yP = yR + dy, quieta = viva === 1;
    const cambiar = (i) => g.zona(X(i) - l / 2, yC - l / 2, l, l, 'cifras', (c) => c.map((x, j) => (j === i ? (x + 1) % 10 : x)), { etiqueta: `Digit ${i + 1}: ${d.cifras[i]}. Tap to add one to it` });
    if (viva > 0) {
      if (est) g.texto('Digits', 4, 10, { tam: 13, color: 'suave', alfa: viva }); else g.texto('Digits', 4, yC, { tam: 15, color: 'suave', alfa: viva });
      d.cifras.forEach((c, i) => {
        g.ficha(String(c), X(i) - l / 2, yC - l / 2, l, l, { color: 'd1', grosor: 2, tam: 21, peso: 600, alfa: turno(f(0), i, N) * viva });
        if (f(0) === 1 && (f(1) === 0 || (f(2) === 1 && f(3) === 0) || f(4) === 1)) cambiar(i);
      });
      if (f(1) === 0) {
        // Una recta con lo que aporta cada cifra: la decena no cuenta, solo lo que sobra
        const a = tramo(f(0), 0.5, 0.8), s = tramo(f(0), 0.75, 1), xb = est ? 8 : izq + 20, wb = W - xb - (est ? 8 : 20), yb = yR + 92, u = wb / Math.max(20, d.suma); let x = xb;
        g.texto(`${d.cifras.join(' + ')} = ${d.suma}`, W / 2, yR - 14, { alin: 'center', tam: est ? 20 : 28, peso: 600, alfa: a });
        g.texto('Last digit:', W / 2 + 14, yR + 38, { alin: 'right', tam: 17, color: 'suave', alfa: s }); g.ficha(String(d.suma % 10), W / 2 + 28, yR + 38 - l / 2, l, l, { color: 'd5', grosor: 2.5, tam: 21, peso: 700, alfa: s });
        for (let i = 0; i < d.suma; i++) { const suelta = i >= d.suma - (d.suma % 10); g.caja(x, yb, u - 2, 22, { relleno: suelta ? 'd5' : 'd1', alfaRelleno: suelta ? 1 : 0.3, color: suelta ? 'd5' : 'd1', grosor: 1, radio: 2, alfa: a * turno(tramo(f(0), 0.5, 1), i, d.suma, 0.9) }); x += u; }
        for (let k = 0; k < Math.floor(d.suma / 10); k++) { const x1 = xb + k * 10 * u, x2 = x1 + 10 * u - 2; g.camino([[x1, yb + 28], [x1, yb + 34], [x2, yb + 34], [x2, yb + 28]], { color: 'lineaFuerte', grosor: 1.5, alfa: s }); g.texto('10', (x1 + x2) / 2, yb + 48, { alin: 'center', tam: 13, color: 'suave', alfa: s }); }
        if (d.suma % 10) g.texto(est ? `${d.suma % 10}` : `${d.suma % 10} is left`, xb + (d.suma - (d.suma % 10) / 2) * u - (est ? 0 : 1), yb + 48, { alin: 'center', tam: 14, peso: 700, color: 'd5', alfa: s });
      }
    }
    if (f(1) > 0 && f(2) < 0.12) {
      const a = 1 - tramo(f(2), 0, 0.1), q = tramo(f(1), 0.05, 0.4), m = izq + (N * paso) / 2, w = est ? 170 : 240;
      d.cifras.forEach((_, i) => g.enlace(X(i), yC + l / 2, m + (i - 2.5) * (est ? 18 : 26), yR - 28, { vertical: true, color: 'd1', grosor: 2.5, p: q, alfa: a }));
      nodo(g, 'Network, one pass', m - w / 2, yR - 28, w, 56, { color: 'd2', alfa: a, tam: 17 });
      g.flecha(m, yR + 32, m, yP - l / 2 - 6, { color: 'd2', grosor: 3, p: tramo(f(1), 0.45, 0.65), alfa: a });
      const b = tramo(f(1), 0.65, 1) * a;
      g.ficha('?', m - l / 2, yP - l / 2, l, l, { color: 'mal', grosor: 2.5, tam: 24, peso: 700, alfa: b });
      g.texto('Right 10%: pure chance', m, yP + 52, { alin: 'center', tam: 17, peso: 600, alfa: b });
      // Una de cada diez respuestas es buena
      for (let i = 0; i < 10; i++) g.circulo(m + (i - 4.5) * 24, yP + 84, 8, { relleno: i ? undefined : 'd5', color: i ? 'mal' : 'd5', grosor: 2, alfa: b });
    }
    const av = ult ? limitar((f(4) - 0.12) / 0.7) * N : limitar((f(2) - 0.12) / 0.86) * N;
    if ((f(2) > 0.1 || ult) && viva > 0) {
      const R = ult ? d.mala : d.bien, wR = est ? 44 : 64, a0 = viva * (ult ? 1 : tramo(f(2), 0.1, 0.16));
      if (!est) { g.texto('Network', 4, yR, { tam: 15, color: 'suave', alfa: a0 }); g.texto('Written', 4, yP, { tam: 15, color: 'suave', alfa: a0 }); g.texto('Sum', 4, yP + l / 2 + 18, { tam: 15, color: 'suave', alfa: a0 }); }
      for (let i = 0; i < N; i++) {
        const q = limitar(av - i); if (q <= 0) continue;
        const e = ult ? d.errores[i] : 0, mal = R[i].sale !== d.bien[i].sale, b = tramo(q, 0.6, 0.9) * viva, viene = i && R[i - 1].sale !== d.bien[i - 1].sale;
        if (i) g.enlace(X(i - 1) + l / 2, yP, X(i) - wR / 2 + 6, yR + 20, { color: viene ? 'mal' : 'd5', grosor: viene ? 4 : 2.5, p: tramo(q, 0, 0.4), alfa: viva });
        g.flecha(X(i), yC + l / 2 + 2, X(i), yR - 22, { color: 'd1', p: tramo(q, 0, 0.4), alfa: viva });
        nodo(g, e ? `off by ${signo(e)}` : 'network', X(i) - wR / 2, yR - 20, wR, 40, { color: e ? 'mal' : 'd2', activo: q < 1 ? 1 : 0, alfa: viva * tramo(q, 0.2, 0.45), tam: est ? 14 : 15 });
        g.flecha(X(i), yR + 22, X(i), yP - l / 2 - 2, { color: e ? 'mal' : 'd2', p: tramo(q, 0.45, 0.7), alfa: viva });
        g.caja(X(i) - l / 2, yP - l / 2, l, l, { relleno: 'panel', color: mal ? 'mal' : 'd5', grosor: i === N - 1 ? 3.5 : 2, alfa: b });
        g.caja(X(i) - l / 2, yP - l / 2, l, l, { relleno: mal ? 'mal' : 'd5', alfaRelleno: 0.18, alfa: b });
        g.texto(String(R[i].sale), X(i), yP, { alin: 'center', tam: 21, peso: 700, alfa: b });
        g.texto(est ? `${R[i].antes}+${d.cifras[i]}=${R[i].suma}` : `${R[i].antes} + ${d.cifras[i]} = ${R[i].suma}`, X(i), yP + l / 2 + (est ? 14 : 18), { alin: 'center', tam: est ? 12 : 14, color: 'suave', alfa: b });
        if (f(4) === 1) {
          g.zona(X(i) - wR / 2, yR - 20, wR, 40, 'errores', (z) => z.map((x, j) => (j === i ? { 0: 1, 1: -1, [-1]: 0 }[x] : x)), { etiqueta: `Step ${i + 1}: ${e > 0 ? 'one too many' : e ? 'one too few' : 'correct'}. Tap to change it`, puesto: !!e });
          g.nota(X(i) - l / 2, yP - l / 2, l, l, `Step ${i + 1}: ${R[i].antes} plus ${d.cifras[i]} is ${R[i].suma}, so it should write ${R[i].suma % 10}. ${e ? `It wrote ${R[i].sale}.` : viene ? 'The sum is right, but it started from bad data.' : 'That is what it wrote.'}`);
        }
      }
      const fin = tramo(av, N - 0.2, N) * viva, r = R[N - 1].sale, ok = r === d.bien[N - 1].sale;
      g.texto(`Answer: ${r}. ${!ok ? `It should have been ${d.bien[N - 1].sale}` : ult && d.F.length > 1 ? 'Right, by chance' : 'Correct'}`, W - 4, yP + l / 2 + (est ? 38 : 44) + (ult ? 0 : 14), { alin: 'right', tam: 17, peso: 600, color: ok ? 'tinta' : 'mal', alfa: fin });
    }
    // Cuántas cadenas llegan enteras según lo largas que sean
    if (ult) {
      const a = tramo(f(4), 0.8, 1), y1 = H - 24, y0 = est ? 326 : 312, h = y1 - y0, xb = est ? 6 : izq, w = W - xb - 4, u = w / LARGA, q = 1 - d.fallo / 100, B = (n) => q ** n * h;
      g.texto(est ? 'Chains without a single failure' : 'Chains that arrive without a single failure, by number of steps', xb, y0 - 16, { tam: 13, color: 'suave', alfa: a });
      g.texto(`${d.fallo}% per step`, W - 4, y0 - 16, { alin: 'right', tam: 13.5, peso: 700, color: 'd4', alfa: a });
      for (let n = 1; n <= LARGA; n++) { const x = xb + (n - 1) * u, marca = n === N || n === LARGA; g.caja(x, y0, u - 2, h, { relleno: 'mal', alfaRelleno: 0.12, radio: 2, alfa: a }); g.caja(x, y1 - B(n) * a, u - 2, B(n) * a, { relleno: 'd5', alfaRelleno: marca ? 1 : 0.45, radio: 2, alfa: a }); }
      g.linea(xb, y1, W - 4, y1, { color: 'lineaFuerte', grosor: 1.5, alfa: a });
      [[1, '1', 'left'], [N, '6 steps', 'center'], [LARGA, '30 steps', 'right']].forEach(([n, s, alin]) => g.texto(s, alin === 'left' ? xb : alin === 'right' ? W - 4 : xb + (n - 0.5) * u, y1 + 14, { alin, tam: 13, color: 'suave', alfa: a }));
      const x6 = xb + (N - 0.5) * u, por = (n) => { const x = 100 * q ** n; return `${x < 0.5 ? '<1' : num(x, 0)}%`; };
      g.texto(por(N), x6 + 24, Math.min(y1 - 12, y1 - B(N) + 2), { tam: 16, peso: 700, alfa: a, halo: true }); g.texto(por(LARGA), W - 4, Math.min(y1 - 12, y1 - B(LARGA) - 12), { alin: 'right', tam: 16, peso: 700, alfa: a, halo: true });
      if (f(4) === 1) { g.circulo(x6 - 1, y1 - B(N), 6, { relleno: 'd4', color: 'fondo', grosor: 2 }); g.asa(x6 - 1, y1 - B(N), 'fallo', (_, y) => limitar(Math.round(100 * (1 - limitar((y1 - y) / h, 0.01, 1) ** (1 / N))), 1, 20), { eje: 'y', r: 12, etiqueta: `Failures per step: ${d.fallo}%` }); }
    }
    if (graf > 0) {
      const xi = est ? 8 : 140, w = W - xi - 66;
      g.texto('Accuracy by number of examples seen', 4, 12, { tam: 14, color: 'suave', alfa: graf });
      MEDIDO.forEach(([n, a, b], i) => {
        const y = est ? 72 + i * 104 : 80 + i * 130, hb = est ? 24 : 38, q = tramo(f(3), 0.15 + i * 0.12, 0.6 + i * 0.12);
        g.texto(`${n} examples`, 4, est ? y - 27 : y + hb / 2 + 3, { tam: 15, peso: 600, alfa: graf });
        [[a, 'd1', 'in one go'], [b, 'd5', 'step by step']].forEach(([z, c, s], k) => {
          const yy = y + k * (hb + 6); g.caja(xi, yy - hb / 2, (z / 100) * w * q, hb, { relleno: c, radio: 3, alfa: graf });
                    if (!k && !est) { g.linea(xi + 0.1 * w, y - hb / 2 - 6, xi + 0.1 * w, y + hb / 2 + 2, { color: 'mal', grosor: 2.5, raya: [5, 4], alfa: q * graf }); if (!i) g.texto('at random', xi + 0.1 * w, y - hb / 2 - 16, { alin: 'center', tam: 13, color: 'mal', alfa: q * graf }); }
          g.texto(`${z}%`, xi + (z / 100) * w * q + 12, yy, { peso: 700, tam: 16, alfa: q * graf, halo: true });
          if (k === 0) g.texto(s, xi + (z / 100) * w * q + 58, yy, { tam: 14, color: 'suave', alfa: q * graf });
          else g.texto(s, xi + 10, yy, { tam: 14, peso: 600, color: 'fondo', alfa: q * graf });
        });
      });
    }
  },
};
