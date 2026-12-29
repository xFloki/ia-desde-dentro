import { num, tramo, turno, limitar, mezcla, azar, normal } from '../nucleo/lienzo.js';

// Ventas mensuales inventadas: tendencia, estación y un ruido que se arrastra de un mes a otro.
const N = 72, INICIO = 36, r = azar(21), SERIE = [];
let arr = 0; for (let t = 0; t < N; t++) { arr = 0.75 * arr + 4 * normal(r); SERIE.push(60 + 0.75 * t + 16 * Math.sin((2 * Math.PI * t) / 12) + arr); }
// El mismo modelo en las dos pruebas: la media de los dos meses conocidos más cercanos.
const predecir = (t, sabe) => { const v = [...sabe].sort((a, b) => Math.abs(a - t) - Math.abs(b - t)).slice(0, 2); return { v, z: (SERIE[v[0]] + SERIE[v[1]]) / 2 }; };
const prueba = (ts, sabe) => { const ps = ts.map((t) => ({ t, ...predecir(t, sabe) })); return { ps, e: ps.reduce((s, p) => s + Math.abs(p.z - SERIE[p.t]), 0) / ts.length }; };
const TODOS = SERIE.map((_, t) => t), orden = TODOS.map((t) => [r(), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), OCULTOS = orden.slice(0, 14).sort((a, b) => a - b);
const Z0 = Math.min(...SERIE) - 6, Z1 = Math.max(...SERIE) + 6, CADA = [4, 6, 12], MESES = [...'JFMAMJJASOND'], NOMBRES = 'January February March April May June July August September October November December'.split(' ');
const fecha = (t) => `${NOMBRES[t % 12]} of year ${Math.floor(t / 12) + 1}`;

export default {
  titulo: 'Testing without looking at the future',
  entradilla: 'Why you cannot shuffle a time series to test a model.',
  descripcion: 'A series of monthly sales. When it is shuffled, the model guesses each month using later months and seems very good. With a window that moves forward, it only knows the past and its real error shows.',
  controles: [{ id: 'h', etiqueta: 'Months predicted each time', tipo: 'opciones', valor: '6', opciones: CADA.map((x) => [String(x), String(x)]) }, { id: 'corte', tipo: 'libre', valor: INICIO }, { id: 'ocultos', tipo: 'libre', valor: OCULTOS }, { id: 'examen', tipo: 'libre', valor: null }],
  reto: { texto: 'In step 2, hide at least six months without any prediction being able to use a later month.', bien: 'There is only one way: hiding the end of the series. That way everything the model knows happened before what it has to guess, which is exactly what respecting the order means.',
    solucion: { ocultos: [64, 65, 66, 67, 68, 69, 70, 71] }, paso: 2, logrado: (v, d) => d.B.ps.length >= 6 && !d.mira },
  preparar({ h, corte: pedido, ocultos, examen }) {
    const H = +h, corte = Math.min(pedido, N - H), V = []; for (let c = corte; c + H <= N; c += H) V.push({ c, ...prueba(TODOS.slice(c, c + H), TODOS.slice(0, c)) });
    const B = prueba(ocultos, TODOS.filter((t) => !ocultos.includes(t)));
    return { h: H, V, e: V.reduce((s, v) => s + v.e, 0) / V.length, corte, ocultos, B, mira: B.ps.filter((p) => p.v.some((j) => j > p.t)).length, azar: ocultos.join() === OCULTOS.join(), ver: Math.min(examen ?? V.length - 1, V.length - 1) };
  },
  pasos: (v, d) => {
    const n = d.ocultos.length, b = num(d.B.e, 1), uno = d.V.length === 1;
    return [
      { titulo: 'A series has an order', dur: 2.4, texto: `${N / 12} years of monthly sales, made up. They rise little by little and a peak repeats every year. We want to know how wrong a model will be when it predicts the months to come.` },
      { titulo: 'If you shuffle, it cheats', dur: 3.2, texto: `${d.azar ? `${n} months are hidden at random` : n === 1 ? 'You have hidden 1 month' : `You have hidden ${n} months`} and the model ${n === 1 ? 'guesses it' : 'guesses them'} with the average of the two closest known ones. ${d.azar ? `It is only wrong by ${b} on average, because it almost always knows what happened just afterwards.` : `It is wrong by ${b} on average, and ${d.mira ? (d.mira === n ? 'for all of them it used some later month.' : `for ${d.mira} of ${n} it used some later month.`) : 'no prediction has seen a later month.'}`}`, pista: 'Paint on the calendar which months are hidden.' },
      { titulo: 'Training with the past', dur: 3, texto: `Now the same model knows the first ${d.corte} months and predicts the next ${d.h}. The two closest are the last ones it has seen. The error ${d.V[0].e > d.B.e + 0.05 ? 'rises to' : 'is'} ${num(d.V[0].e, 1)}.`, pista: 'Drag the cut, or the end of the red stretch to predict more or fewer months.' },
      { titulo: 'The window moves forward', dur: 5.5, texto: `Those ${d.h} months are added to what is known, the next ones are predicted and it is measured again. ${uno ? 'Only 1 exam fits here, and it' : `There are ${d.V.length} exams, and none of them`} ${uno ? 'has not seen' : 'has seen'} the future.`, pista: uno ? undefined : 'Drag the window to go over each exam.' },
      { titulo: 'The real error', dur: 2.4, texto: `It is the same model with the same data: ${b} ${d.azar ? 'when shuffled' : 'with the months you have hidden'} and ${num(d.e, 1)} respecting the order. The second is the one you will meet when you use it. In the test, predict as many months as you will really need, because the error changes.` },
    ];
  },
  alto: (W) => (W < 560 ? 448 : 440),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, x0 = 4, w = W - 8, yT = 30, yB = est ? 190 : mezcla(H - 40, 215, tramo(f(1), 0, 0.14)), X = (t) => x0 + ((t + 0.5) / N) * w, Y = (z) => yB - ((z - Z0) / (Z1 - Z0)) * (yB - yT), c = w / N, nV = d.V.length;
    const bar = tramo(f(1), 0, 0.12) * (1 - tramo(f(2), 0, 0.12)), ven = tramo(f(2), 0, 0.12), fin = tramo(f(4), 0, 0.2), repaso = f(3) === 1;
    const s = repaso ? d.ver : f(3) > 0 ? f(3) * (nV - 1) : 0, k = Math.min(nV - 1, Math.ceil(s - 1e-9)), en = f(3) > 0 ? (s % 1 || 1) : 1, V = d.V[k], paso = [0, 1, 2, 3, 4].find((q) => f(q) === 1 && f(q + 1) === 0);
    g.texto(est ? 'Monthly sales, over six years' : 'Monthly sales', x0, 8, { tam: 13, color: 'suave' }); g.linea(x0, yB, x0 + w, yB, { color: 'lineaFuerte' });
    for (let a = 0; a < N / 12; a++) { g.linea(x0 + a * 12 * c, yB, x0 + a * 12 * c, yB + 5, { color: 'lineaFuerte' }); g.texto(est ? `${a + 1}` : `year ${a + 1}`, x0 + (a * 12 + 6) * c, yB + 14, { alin: 'center', tam: 13, color: 'suave' }); }
    // Tramos conocido y por predecir
    if (ven > 0) { g.caja(x0, yT - 6, V.c * c, yB - yT + 6, { relleno: 'd1', alfaRelleno: 0.13, radio: 3, alfa: ven * (1 - fin) }); g.caja(x0 + V.c * c, yT - 6, d.h * c, yB - yT + 6, { relleno: 'd4', alfaRelleno: 0.16, radio: 3, alfa: ven * (1 - fin) }); }
    if (bar > 0) d.ocultos.forEach((t, i) => g.caja(x0 + t * c, yT - 6, c, yB - yT + 6, { relleno: 'd4', alfaRelleno: 0.13, radio: 0, alfa: bar * turno((f(1) - 0.05) / 0.4, i, d.ocultos.length, 0.8) }));
    const n = Math.max(2, Math.ceil(N * tramo(f(0), 0, 0.9))), corte = ven > 0 ? V.c : N, L = (a, b, o) => g.camino(SERIE.slice(a, b).map((z, i) => [X(a + i), Y(z)]), o);
    if (ven > 0 && fin < 1) { L(0, corte, { color: 'd1', grosor: 2.5 }); L(corte - 1, N, { color: 'lineaFuerte', grosor: 2, alfa: 0.7 }); } else L(0, n, { color: 'd1', grosor: 2.5, alfa: 1 - 0.5 * bar });
    const punto = (p, a, conv) => {
      if (a <= 0) return;
      if (conv) p.v.forEach((j) => g.linea(X(j), Y(SERIE[j]), X(p.t), Y(p.z), { color: j > p.t ? 'mal' : 'd1', grosor: 2, alfa: a }));
      g.linea(X(p.t), Y(p.z), X(p.t), Y(SERIE[p.t]), { color: 'd4', grosor: 2, alfa: a * 0.7 });
      g.circulo(X(p.t), Y(SERIE[p.t]), est ? 3 : 4, { relleno: 'fondo', color: 'd1', grosor: 2, alfa: a }); g.circulo(X(p.t), Y(p.z), est ? 3.5 : 4.5, { relleno: 'd4', alfa: a });
      if (a === 1 && !est && (paso === 1 || paso === 2)) g.nota(limitar(X(p.t) - 12, 0, W - 24), Math.min(Y(p.z), Y(SERIE[p.t])) - 10, 24, Math.abs(Y(p.z) - Y(SERIE[p.t])) + 20, `${fecha(p.t)}: it predicts ${num(p.z, 0)} and it was ${num(SERIE[p.t], 0)}.`);
    };
    if (bar > 0) d.B.ps.forEach((p, i) => punto(p, turno((f(1) - 0.12) / 0.75, i, d.ocultos.length, 0.6) * bar, true));
    if (ven > 0) V.ps.forEach((p, i) => punto(p, turno(repaso ? 1 : f(3) > 0 ? en * 1.6 : (f(2) - 0.3) / 0.5, i, d.h, 0.6) * ven * (1 - fin)));
    // Al final, todas las predicciones honradas a la vez
    if (fin > 0) d.V.forEach((v, i) => { const q = turno((f(4) - 0.1) / 0.8, i, nV, 0.5) * fin; v.ps.forEach((p) => g.linea(X(p.t), Y(p.z), X(p.t), Y(SERIE[p.t]), { color: 'd4', grosor: est ? 1.5 : 2.5, alfa: 0.45 * q })); g.linea(X(v.c), Y(v.ps[0].z), X(v.c + d.h - 1), Y(v.ps[0].z), { color: 'd4', grosor: 4, alfa: q }); });
    // Asas: el corte, cuántos meses se predicen y qué examen se mira
    if (paso === 2) {
      const xc = x0 + V.c * c, xf = Math.min(xc + d.h * c, W - 13);
      g.linea(xc, yT - 6, xc, yB, { color: 'd4', grosor: 2.5 }); g.circulo(xc, yT + 6, 6, { relleno: 'd4', color: 'fondo', grosor: 2 }); g.circulo(xf, yB - 14, 6, { relleno: 'd4', color: 'fondo', grosor: 2 });
      g.asa(xc, yT + 6, 'corte', (x) => limitar(Math.round((x - x0) / c), 30, N - d.h), { eje: 'x', r: 13, paso: c, etiqueta: `Cut: it knows ${V.c} months` });
      g.asa(xf, yB - 14, 'h', (x) => { const q = (x - xc) / c, L2 = CADA.filter((z) => d.corte + z <= N); return String(L2.reduce((a, z) => (Math.abs(z - q) < Math.abs(a - q) ? z : a), L2[0])); }, { eje: 'x', r: 13, paso: 4 * c, etiqueta: `Months predicted: ${d.h}` });
    }
    if (paso === 3 && nV > 1) { const xc = x0 + (V.c + d.h / 2) * c, yy = yB - 14; g.circulo(xc, yy, 6, { relleno: 'd4', color: 'fondo', grosor: 2 }); g.asa(xc, yy, 'examen', (x) => limitar(Math.round(((x - x0) / c - d.corte - d.h / 2) / d.h), 0, nV - 1), { eje: 'x', r: 13, paso: d.h * c, etiqueta: `Exam ${k + 1} of ${nV}` }); }
    // Leyenda y filas
    const y0 = yB + 44;
    if (bar > 0) {
      // Calendario: una fila por año y una casilla por mes
      const a = bar * tramo(f(1), 0, 0.2), xk = est ? x0 : x0 + 46, cw = est ? w / 12 : 36, yk = est ? yB + 48 : yB + 52, al = est ? 25 : 27;
      MESES.forEach((m, i) => g.texto(m, xk + (i + 0.5) * cw, yk - 10, { alin: 'center', tam: 12, color: 'suave', alfa: a }));
      TODOS.forEach((t) => {
        const i = d.ocultos.indexOf(t), x = xk + (t % 12) * cw, y = yk + Math.floor(t / 12) * al, on = i >= 0, q = on ? turno((f(1) - 0.05) / 0.4, i, d.ocultos.length, 0.8) : 0;
        g.caja(x + 1, y + 1, cw - 2, al - 2, { relleno: 'd1', alfaRelleno: 0.35, radio: 3, alfa: a * (1 - q) }); if (on) { g.caja(x + 1, y + 1, cw - 2, al - 2, { relleno: 'd4', radio: 3, alfa: a * q }); g.texto('?', x + cw / 2, y + al / 2, { alin: 'center', tam: 15, peso: 700, color: 'fondo', alfa: a * q }); }
        if (paso === 1) g.zona(x, y, cw, al, 'ocultos', (o, pon) => { const z = pon ? [...new Set([...o, t])].sort((p, q) => p - q) : o.filter((p) => p !== t); return z.length && z.length <= N - 2 ? z : o; }, { pintar: true, puesto: on, etiqueta: `${fecha(t)}: ${on ? 'hidden' : 'known'}` });
      });
      if (!est) {
        for (let q = 0; q < N / 12; q++) g.texto(`year ${q + 1}`, xk - 8, yk + (q + 0.5) * al, { alin: 'right', tam: 13, color: 'suave', alfa: a });
        const xl = xk + 12 * cw + 34, l = (i, col, t2) => { g.linea(xl, yk + 14 + i * 28, xl + 18, yk + 14 + i * 28, { color: col, grosor: 3, alfa: a }); g.texto(t2, xl + 28, yk + 14 + i * 28, { tam: 14, alfa: a }); };
        g.circulo(xl + 9, yk + 14, 5.5, { relleno: 'd4', alfa: a }); g.texto('prediction', xl + 28, yk + 14, { tam: 14, alfa: a }); l(1, 'd1', 'uses an earlier month'); l(2, 'mal', 'uses a later month');
        const b = bar * tramo(f(1), 0.85, 1); g.texto('Average error', xl, yk + 104, { tam: 15, color: 'suave', alfa: b }); g.texto(num(d.B.e, 1), xl, yk + 134, { tam: 30, peso: 700, alfa: b });
        g.texto(d.mira ? `${d.mira} see the future` : 'none sees the future', xl + 74, yk + 136, { tam: 14, peso: 600, color: d.mira ? 'mal' : 'd5', alfa: b });
      } else {
        const yl = yk + 6 * al + 16; g.linea(x0, yl, x0 + 14, yl, { color: 'mal', grosor: 3, alfa: a }); g.texto(`later month: ${d.mira} of ${d.ocultos.length}`, x0 + 21, yl, { tam: 13, alfa: a }); g.texto(`Error: ${num(d.B.e, 1)}`, x0 + w, yl, { alin: 'right', tam: 17, peso: 700, alfa: bar * tramo(f(1), 0.85, 1) });
      }
    }
    if (ven > 0 && fin < 1) {
      const a = ven * (1 - fin), al = Math.min(26, (H - y0 - 14) / nV), xp = Math.max(x0 + d.corte * c + 4, x0 + 60);
      g.texto('knows', x0, y0 - 6, { tam: 14, peso: 600, alfa: a }); g.texto('predicts', Math.min(xp, x0 + w - 54), y0 - 6, { tam: 14, peso: 600, alfa: a });
      d.V.forEach((v, i) => {
        if (i > k && !repaso) return; const y = y0 + 8 + i * al, ya = repaso || i !== k, q = ya ? 1 : f(3) > 0 ? tramo(en, 0, 0.3) : tramo(f(2), 0.05, 0.3), z = ya ? 1 : f(3) > 0 ? tramo(en, 0.5, 0.9) : tramo(f(2), 0.8, 1), luz = repaso && i !== k ? 0.55 : 1;
        g.caja(x0, y, v.c * c - 1, al - 4, { relleno: 'd1', alfaRelleno: 0.55, radio: 3, alfa: q * a * luz }); g.caja(x0 + v.c * c, y, d.h * c - 1, al - 4, { relleno: 'd4', radio: 3, alfa: q * a * luz });
        const der = v.c + d.h < N - (est ? 14 : 9), t = est ? num(v.e, 1) : `error ${num(v.e, 1)}`; g.texto(t, der ? x0 + (v.c + d.h) * c + 8 : x0 + v.c * c - 8, y + al / 2 - 2, { alin: der ? 'left' : 'right', tam: limitar(al - 3, 12, 15), peso: luz === 1 ? 700 : 500, alfa: z * a });
      });
    }
    // Mientras solo hay un examen, se compara con el error de antes
    const cmp = tramo(f(2), 0.8, 1) * (1 - tramo(f(3), 0, 0.06));
    if (cmp > 0) { const m = Math.max(d.B.e, d.V[0].e) || 1, xb = est ? 122 : 170; [[d.azar ? 'Shuffling' : 'With your months', d.B.e, 'lineaFuerte'], ['With the past', d.V[0].e, 'd4']].forEach(([t, e, col], i) => { const y = y0 + (est ? 66 : 74) + i * (est ? 32 : 38), wb = (e / m) * (W - xb - 56); g.texto(t, x0, y, { tam: est ? 14 : 15, peso: 600, alfa: cmp }); g.caja(xb, y - 10, wb * cmp, 20, { relleno: col, radio: 3, alfa: cmp }); g.texto(num(e, 1), xb + wb + 8, y, { tam: 15, peso: 700, alfa: cmp }); }); }
    if (fin > 0) {
      const m = Math.max(d.B.e, d.e) || 1, xb = est ? x0 : 200, wb = W - xb - 60;
      [[d.azar ? 'Shuffling' : 'With your months', d.B.e, 'lineaFuerte'], ['Respecting the order', d.e, 'd4']].forEach(([t, e, col], i) => { const y = y0 + (est ? 36 : 26) + i * (est ? 70 : 60), q = tramo(f(4), 0.2 + i * 0.2, 0.7 + i * 0.3); g.texto(t, x0, est ? y - 28 : y, { tam: 16, peso: 600, alfa: fin }); g.caja(xb, y - 15, (e / m) * wb * q, 30, { relleno: col, radio: 4, alfa: fin }); g.texto(num(e, 1), xb + (e / m) * wb * q + 10, y, { tam: 18, peso: 700, alfa: q }); });
      g.texto('Average error, in monthly sales', xb, y0 + (est ? 142 : 124), { tam: 14, color: 'suave', alfa: fin });
    }
  },
};
