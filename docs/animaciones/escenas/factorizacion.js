import { num, tramo, turno, mezcla, azar } from '../nucleo/lienzo.js';

// Factorización de matrices entrenada de verdad con descenso de gradiente. 0 es un hueco.
const GENTE = ['Ana', 'Luis', 'Marta', 'Iván', 'Sara'], PELIS = ['Espías', 'Robots', 'Boda', 'Cartas', 'Viaje'];
const NOTAS = [[5, 4, 1, 0, 3], [4, 0, 1, 1, 0], [1, 0, 5, 4, 3], [1, 1, 0, 5, 3], [5, 5, 0, 2, 4]];
const F = 5, C = 5, VUELTAS = 400, PASO = 0.03, FRENO = 0.1, r = azar(4), CONOCIDAS = NOTAS.flatMap((f, i) => f.flatMap((n, j) => (n ? [[i, j, n]] : [])));
const nuevo = () => [...Array(5)].map(() => [0.5 + r(), 0.5 + r()]);
const pred = ({ P, Q }, i, j) => P[i][0] * Q[j][0] + P[i][1] * Q[j][1];
const error = (m) => Math.sqrt(CONOCIDAS.reduce((s, [i, j, n]) => s + (n - pred(m, i, j)) ** 2, 0) / CONOCIDAS.length);
const FOTOS = [{ P: nuevo(), Q: nuevo() }];
for (let k = 0; k < VUELTAS; k++) {
  const m = { P: FOTOS[k].P.map((x) => [...x]), Q: FOTOS[k].Q.map((x) => [...x]) };
  for (const [i, j, n] of CONOCIDAS) { const e = n - pred(m, i, j); for (const d of [0, 1]) { const p = m.P[i][d], q = m.Q[j][d]; m.P[i][d] += PASO * (e * q - FRENO * p); m.Q[j][d] += PASO * (e * p - FRENO * q); } }
  FOTOS.push(m);
}
const FIN = FOTOS[VUELTAS];

export default {
  titulo: 'Rellenar los huecos',
  entradilla: 'Cómo adivina un recomendador la nota que pondrías a algo que no has visto.',
  descripcion: 'Una tabla de personas por películas con huecos. A cada persona y a cada película se le dan dos números, cuyo producto predice la nota. Las notas conocidas corrigen esos números y al final se recomienda el hueco con mejor predicción.',
  controles: [{ id: 'p', etiqueta: 'Recomendar a', tipo: 'opciones', valor: '1', opciones: GENTE.map((n, i) => [String(i), n]) }],
  preparar: ({ p }) => {
    const i = +p, hu = PELIS.map((_, j) => j).filter((j) => !NOTAS[i][j]).sort((a, b) => pred(FIN, i, b) - pred(FIN, i, a)), j = NOTAS[i].findIndex((n) => n), m = FOTOS[0];
    return { i, hu, j, n: NOTAS[i][j], a: m.P[i], b: m.Q[j], z: pred(m, i, j) };
  },
  pasos: (v, d) => {
    const mejor = pred(FIN, d.i, d.hu[0]);
    return [
      { titulo: 'Una tabla llena de huecos', dur: 2.4, texto: `Cinco personas han puntuado de 1 a 5 algunas películas. Hay ${CONOCIDAS.length} notas y ${F * C - CONOCIDAS.length} huecos. En un servicio real, casi todo son huecos.` },
      { titulo: 'Dos números para cada uno', dur: 2.6, texto: 'A cada persona y a cada película se le dan dos números, al principio al azar. Son vectores: acabarán guardando sus gustos y su estilo.' },
      { titulo: 'El producto predice la nota', dur: 3, texto: `Se multiplican por parejas y se suma. Para ${GENTE[d.i]} y «${PELIS[d.j]}» sale ${num(d.z, 1)}, y la nota de verdad es ${d.n}. El error, ${num(d.n - d.z, 1)}, dice hacia dónde mover los cuatro números.` },
      { titulo: 'Se corrige con todas las notas', dur: 6, texto: `Se repite ${VUELTAS} veces con las notas conocidas y el error típico baja de ${num(error(FOTOS[0]), 2)} a ${num(error(FIN), 2)}. Los huecos se rellenan solos, porque usan los mismos números.` },
      { titulo: 'Se recomienda el mejor hueco', dur: 2.4, texto: `${d.hu.length > 1 ? `De lo que ${GENTE[d.i]} no ha visto, lo mejor es` : `A ${GENTE[d.i]} solo le falta por ver`} «${PELIS[d.hu[0]]}», con un ${num(mejor, 1)} previsto${mejor < 3 ? ', así que no conviene recomendársela' : ''}. Nadie ha dicho de qué trata cada película. Con tan pocas notas es solo un juguete: a una persona nueva, sin notas, no sabría qué decirle.` },
    ];
  },
  alto: (W) => (W < 560 ? 360 : 395),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, xn = 2, wn = est ? 46 : 70, wv = est ? 29 : 44, x0 = wn + 2 * wv + (est ? 6 : 16), cw = Math.min(est ? 80 : 104, (W - x0 - 2) / C), ch = est ? 40 : 44, y0 = est ? 82 : 88, hv = est ? 27 : 30;
    const s = f(3) ** 1.6 * VUELTAS, k = Math.floor(s), m = FOTOS[k], p1 = f(1), e = f(2), foco = tramo(e, 0, 0.15) * (1 - tramo(f(3), 0, 0.05)), rec = tramo(f(4), 0, 0.3), t = est ? 13 : 16;
    PELIS.forEach((n, j) => g.texto(n, x0 + (j + 0.5) * cw, 10, { alin: 'center', tam: est ? 12 : 15, peso: 600, alfa: turno(f(0), j, C) }));
    GENTE.forEach((n, i) => g.texto(n, xn, y0 + (i + 0.5) * ch, { tam: est ? 13 : 15, peso: 600, alfa: turno(f(0), i, F) * (1 - 0.6 * Math.max(foco, rec) * (i !== d.i)) }));
    // Vectores
    const val = (z, x, y, w, h, a, marca) => { if (a <= 0) return; g.caja(x + 1, y + 1, w - 2, h - 2, { relleno: 'd2', alfaRelleno: 0.08 + 0.5 * Math.min(1, Math.abs(z) / 2.4), color: marca > 0.5 ? 'tinta' : 'd2', grosor: marca > 0.5 ? 2.5 : 1, radio: 4, alfa: a }); g.texto(num(z, 1), x + w / 2, y + h / 2, { alin: 'center', tam: t, peso: 600, alfa: a }); };
    for (let i = 0; i < F; i++) for (const q of [0, 1]) val(m.P[i][q], wn + q * wv, y0 + i * ch + (ch - hv) / 2, wv, hv, turno(p1, i, 2 * F) * (1 - 0.55 * Math.max(foco, rec) * (i !== d.i)), i === d.i ? foco : 0);
    for (let j = 0; j < C; j++) for (const q of [0, 1]) val(m.Q[j][q], x0 + j * cw + (cw - Math.min(cw, 60)) / 2, 22 + q * hv, Math.min(cw, 60), hv, turno(p1, F + j, 2 * F) * (1 - 0.55 * foco * (j !== d.j)), j === d.j ? foco : 0);
    // Tabla
    for (let i = 0; i < F; i++) for (let j = 0; j < C; j++) {
      const n = NOTAS[i][j], x = x0 + j * cw, y = y0 + i * ch, a = turno(f(0), i + j, F + C - 1, 0.6), sel = i === d.i && j === d.j, gana = i === d.i && j === d.hu[0] && rec > 0, ap = 1 - 0.65 * Math.max(foco * !sel, rec * (i !== d.i));
      g.caja(x + 2, y + 2, cw - 4, ch - 4, { relleno: n ? 'd1' : 'panel', alfaRelleno: n ? 0.1 + 0.12 * n : 1, color: n ? 'd1' : 'lineaFuerte', raya: n ? [] : [4, 4], grosor: 1.5, radio: 4, alfa: a * ap });
      if (n) g.texto(String(n), x + cw / 2, y + ch / 2, { alin: 'center', tam: est ? 17 : 19, peso: 700, alfa: a * ap });
      else {
        const z = pred(m, i, j), v = tramo(f(3), 0.05, 0.3);
        if (v > 0) { g.caja(x + 2, y + 2, cw - 4, ch - 4, { relleno: gana ? 'marcador' : 'd5', alfaRelleno: gana ? 1 : 0.08 + 0.1 * Math.max(0, Math.min(5, z)), color: gana ? 'marcadorTinta' : 'd5', grosor: gana ? 2.5 : 1.5, radio: 4, alfa: v * ap }); g.texto(num(z, 1), x + cw / 2, y + ch / 2, { alin: 'center', tam: est ? 15 : 17, peso: 600, color: gana ? 'marcadorTinta' : 'tinta', alfa: v * ap }); }
      }
      if (sel && foco > 0) g.caja(x + 1, y + 1, cw - 2, ch - 2, { color: 'tinta', grosor: 3, radio: 5, alfa: foco });
    }
    const yp = y0 + F * ch + (est ? 26 : 32), h1 = tramo(e, 0.25, 0.55) * (1 - tramo(f(3), 0, 0.05)), h2 = tramo(e, 0.65, 0.95) * (1 - tramo(f(3), 0, 0.05));
    if (h1 > 0) {
      g.texto(`${num(d.a[0], 1)} × ${num(d.b[0], 1)} + ${num(d.a[1], 1)} × ${num(d.b[1], 1)} = ${num(d.z, 1)}`, est ? xn : x0, yp, { tam: est ? 16 : 18, peso: 600, alfa: h1 });
      g.texto(`Nota real: ${d.n}. Error: ${num(d.n - d.z, 1)}`, est ? xn : x0, yp + 26, { tam: est ? 15 : 16, color: 'suave', alfa: h2 });
    }
    if (f(3) > 0) {
      const a = tramo(f(3), 0.05, 0.15), w = est ? W - 150 : 260, xb = est ? 144 : x0 + 170;
      g.texto(`Vuelta ${k}`, est ? xn : x0, yp, { tam: 16, peso: 600, alfa: a }); g.texto(`Error ${num(error(m), 2)}`, est ? xn : x0, yp + 24, { tam: 16, peso: 600, alfa: a });
      const ps = []; for (let q = 0; q <= 60; q++) { const u = (q / 60) * s; ps.push([xb + (u / VUELTAS) * w, yp + 26 - (error(FOTOS[Math.floor(u)]) / error(FOTOS[0])) * 34]); }
      g.linea(xb, yp + 28, xb + w, yp + 28, { color: 'lineaFuerte', alfa: a }); g.camino(ps, { color: 'd4', grosor: 3, alfa: a });
    }
  },
};
