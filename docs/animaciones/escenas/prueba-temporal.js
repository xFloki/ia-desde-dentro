import { num, tramo, turno, mezcla, azar, normal } from '../nucleo/lienzo.js';

// Ventas mensuales inventadas: tendencia, estación y un ruido que se arrastra de un mes a otro.
const N = 72, INICIO = 36, r = azar(21), SERIE = [];
let arr = 0; for (let t = 0; t < N; t++) { arr = 0.75 * arr + 4 * normal(r); SERIE.push(60 + 0.75 * t + 16 * Math.sin((2 * Math.PI * t) / 12) + arr); }
// El mismo modelo en las dos pruebas: la media de los dos meses conocidos más cercanos.
const predecir = (t, sabe) => { const v = [...sabe].sort((a, b) => Math.abs(a - t) - Math.abs(b - t)).slice(0, 2); return { v, z: (SERIE[v[0]] + SERIE[v[1]]) / 2 }; };
const prueba = (ts, sabe) => { const ps = ts.map((t) => ({ t, ...predecir(t, sabe) })); return { ps, e: ps.reduce((s, p) => s + Math.abs(p.z - SERIE[p.t]), 0) / ts.length }; };
const TODOS = SERIE.map((_, t) => t), orden = TODOS.map((t) => [r(), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), OCULTOS = orden.slice(0, 14).sort((a, b) => a - b);
const BARAJADA = prueba(OCULTOS, TODOS.filter((t) => !OCULTOS.includes(t)));
const Z0 = Math.min(...SERIE) - 6, Z1 = Math.max(...SERIE) + 6;

export default {
  titulo: 'Probar sin mirar el futuro',
  entradilla: 'Por qué no se puede barajar una serie temporal para examinar un modelo.',
  descripcion: 'Una serie de ventas mensuales. Al barajar, el modelo adivina cada mes usando meses posteriores y parece muy bueno. Con una ventana que avanza, solo conoce el pasado y se ve su error real.',
  controles: [{ id: 'h', etiqueta: 'Meses que se predicen cada vez', tipo: 'opciones', valor: '6', opciones: [['4', '4'], ['6', '6'], ['12', '12']] }],
  preparar: ({ h }) => { const H = +h, V = []; for (let c = INICIO; c + H <= N; c += H) V.push({ c, ...prueba(TODOS.slice(c, c + H), TODOS.slice(0, c)) }); return { h: H, V, e: V.reduce((s, v) => s + v.e, 0) / V.length }; },
  pasos: (v, d) => [
    { titulo: 'Una serie tiene orden', dur: 2.4, texto: `${N / 12} años de ventas mensuales, inventadas. Suben poco a poco y se repite un pico cada año. Queremos saber cuánto se equivocará un modelo al predecir los meses que vienen.` },
    { titulo: 'Si barajas, hace trampa', dur: 3.2, texto: `Se esconden ${OCULTOS.length} meses al azar y el modelo los adivina con la media de los dos conocidos más cercanos. Se equivoca solo en ${num(BARAJADA.e, 1)} de media, porque casi siempre sabe qué pasó justo después.` },
    { titulo: 'Entrenar con el pasado', dur: 3, texto: `Ahora el mismo modelo conoce los primeros ${INICIO} meses y predice los ${d.h} siguientes. Los dos más cercanos son los últimos que ha visto. El error sube a ${num(d.V[0].e, 1)}.` },
    { titulo: 'La ventana avanza', dur: 5.5, texto: `Se añaden esos ${d.h} meses a lo conocido, se predicen los siguientes y se vuelve a medir. Son ${d.V.length} exámenes, y en ninguno se ha visto el futuro.` },
    { titulo: 'El error de verdad', dur: 2.4, texto: `Es el mismo modelo con los mismos datos: ${num(BARAJADA.e, 1)} barajando y ${num(d.e, 1)} respetando el orden. El segundo es el que te encontrarás al usarlo. Predice en la prueba tantos meses como vayas a necesitar de verdad, porque el error cambia.` },
  ],
  alto: (W) => (W < 560 ? 400 : 410),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, x0 = 4, w = W - 8, yT = 26, yB = est ? 190 : 215, X = (t) => x0 + ((t + 0.5) / N) * w, Y = (z) => yB - ((z - Z0) / (Z1 - Z0)) * (yB - yT), c = w / N;
    const bar = tramo(f(1), 0, 0.12) * (1 - tramo(f(2), 0, 0.12)), ven = tramo(f(2), 0, 0.12), fin = tramo(f(4), 0, 0.2);
    const s = f(4) > 0 ? d.V.length - 1 : f(3) > 0 ? Math.min(d.V.length - 1, f(3) * (d.V.length - 1)) : 0, k = Math.min(d.V.length - 1, Math.ceil(s - 1e-9)), en = f(3) > 0 ? (s % 1 || 1) : 1, V = d.V[k];
    g.texto(est ? 'Ventas al mes, durante seis años' : 'Ventas al mes', x0, 8, { tam: 13, color: 'suave' }); g.linea(x0, yB, x0 + w, yB, { color: 'lineaFuerte' });
    for (let a = 0; a < N / 12; a++) { g.linea(x0 + a * 12 * c, yB, x0 + a * 12 * c, yB + 5, { color: 'lineaFuerte' }); g.texto(est ? `${a + 1}` : `año ${a + 1}`, x0 + (a * 12 + 6) * c, yB + 14, { alin: 'center', tam: 13, color: 'suave' }); }
    // Tramos conocido y por predecir
    if (ven > 0) { g.caja(x0, yT - 6, V.c * c, yB - yT + 6, { relleno: 'd1', alfaRelleno: 0.13, radio: 3, alfa: ven * (1 - fin) }); g.caja(x0 + V.c * c, yT - 6, d.h * c, yB - yT + 6, { relleno: 'd4', alfaRelleno: 0.16, radio: 3, alfa: ven * (1 - fin) }); }
    const n = Math.max(2, Math.ceil(N * tramo(f(0), 0, 0.9))), corte = ven > 0 ? V.c : N, L = (a, b, o) => g.camino(SERIE.slice(a, b).map((z, i) => [X(a + i), Y(z)]), o);
    if (ven > 0 && fin < 1) { L(0, corte, { color: 'd1', grosor: 2.5 }); L(corte - 1, N, { color: 'lineaFuerte', grosor: 2, alfa: 0.7 }); } else L(0, n, { color: 'd1', grosor: 2.5, alfa: 1 - 0.5 * bar });
    const punto = (p, a, conv) => {
      if (a <= 0) return;
      if (conv) p.v.forEach((j) => g.linea(X(j), Y(SERIE[j]), X(p.t), Y(p.z), { color: j > p.t ? 'mal' : 'd1', grosor: 2, alfa: a }));
      g.linea(X(p.t), Y(p.z), X(p.t), Y(SERIE[p.t]), { color: 'd4', grosor: 2, alfa: a * 0.7 });
      g.circulo(X(p.t), Y(SERIE[p.t]), est ? 3 : 4, { relleno: 'fondo', color: 'd1', grosor: 2, alfa: a }); g.circulo(X(p.t), Y(p.z), est ? 3.5 : 4.5, { relleno: 'd4', alfa: a });
    };
    if (bar > 0) BARAJADA.ps.forEach((p, i) => punto(p, turno((f(1) - 0.12) / 0.75, i, OCULTOS.length, 0.6) * bar, true));
    if (ven > 0) V.ps.forEach((p, i) => punto(p, turno(f(3) > 0 ? en * 1.6 : (f(2) - 0.3) / 0.5, i, d.h, 0.6) * ven * (1 - fin)));
    // Leyenda y filas
    const y0 = yB + 44, ley = (x, col, t, a, y = y0) => { g.circulo(x + 6, y, 5, { relleno: col, alfa: a }); g.texto(t, x + 18, y, { tam: 14, alfa: a }); };
    if (bar > 0) {
      const a = bar * tramo(f(1), 0.15, 0.3); ley(x0, 'd4', 'predicción', a); g.linea(x0 + (est ? 0 : 130), y0 + (est ? 28 : 0), x0 + (est ? 14 : 146), y0 + (est ? 28 : 0), { color: 'mal', grosor: 3, alfa: a }); g.texto('usa un mes posterior', x0 + (est ? 22 : 154), y0 + (est ? 28 : 0), { tam: 14, alfa: a });
      g.texto(`Error medio: ${num(BARAJADA.e, 1)}`, est ? x0 : x0 + w, y0 + (est ? 62 : 0), { alin: est ? 'left' : 'right', tam: 18, peso: 700, alfa: bar * tramo(f(1), 0.85, 1) });
    }
    if (ven > 0 && fin < 1) {
      const a = ven * (1 - fin), al = Math.min(24, (H - y0 - 22) / d.V.length);
      g.texto('conoce', x0, y0 - 6, { tam: 14, peso: 600, alfa: a }); g.texto('predice', x0 + INICIO * c + 4, y0 - 6, { tam: 14, peso: 600, alfa: a });
      d.V.forEach((v, i) => {
        if (i > k) return; const y = y0 + 8 + i * al, q = i === k ? (f(3) > 0 ? tramo(en, 0, 0.3) : tramo(f(2), 0.05, 0.3)) : 1, z = i === k ? (f(3) > 0 ? tramo(en, 0.5, 0.9) : tramo(f(2), 0.8, 1)) : 1;
        g.caja(x0, y, v.c * c - 1, al - 4, { relleno: 'd1', alfaRelleno: 0.55, radio: 3, alfa: q * a }); g.caja(x0 + v.c * c, y, d.h * c - 1, al - 4, { relleno: 'd4', radio: 3, alfa: q * a });
        const der = v.c + d.h < N - (est ? 14 : 7), t = est ? num(v.e, 1) : `error ${num(v.e, 1)}`; g.texto(t, der ? x0 + (v.c + d.h) * c + 8 : x0 + v.c * c - 8, y + al / 2 - 2, { alin: der ? 'left' : 'right', tam: Math.min(15, al - 3), peso: 600, alfa: z * a });
      });
    }
    if (fin > 0) {
      const m = Math.max(BARAJADA.e, d.e), xb = est ? x0 : 200, wb = W - xb - 60;
      [['Barajando', BARAJADA.e, 'lineaFuerte'], ['Respetando el orden', d.e, 'd4']].forEach(([t, e, col], i) => { const y = y0 + (est ? 22 : 12) + i * (est ? 62 : 50), q = tramo(f(4), 0.2 + i * 0.2, 0.7 + i * 0.3); g.texto(t, x0, est ? y - 26 : y, { tam: 16, peso: 600, alfa: fin }); g.caja(xb, y - 12, (e / m) * wb * q, 24, { relleno: col, radio: 4, alfa: fin }); g.texto(num(e, 1), xb + (e / m) * wb * q + 10, y, { tam: 17, peso: 700, alfa: q }); });
    }
  },
};
