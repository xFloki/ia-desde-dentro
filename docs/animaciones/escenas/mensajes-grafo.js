import { num, tramo, turno, limitar, mezcla } from '../nucleo/lienzo.js';

// Dos grupos de amigos unidos por una sola amistad. Cada persona empieza con su nota (0 a 10) al cine de terror.
const NOM = [...'ABCDEFGHIJ'], INI = [9, 10, 4, 8, 7, 3, 0, 2, 1, 5];
const POS = [[0.06, 0.2], [0.24, 0.06], [0.2, 0.56], [0.42, 0.22], [0.38, 0.8], [0.62, 0.74], [0.6, 0.3], [0.82, 0.92], [0.8, 0.14], [0.95, 0.52]];
const LADOS = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5], [5, 6], [5, 7], [6, 8], [7, 9], [8, 9]];
const VEC = NOM.map((_, i) => LADOS.filter((l) => l.includes(i)).map(([a, b]) => (a === i ? b : a))), VUELTAS = 40;
const media = (x, v) => v.reduce((s, j) => s + x[j], 0) / v.length;
const ESTADOS = [INI];
for (let k = 0; k < VUELTAS; k++) { const x = ESTADOS[k]; ESTADOS.push(x.map((z, i) => 0.5 * z + 0.5 * media(x, VEC[i]))); }
const abanico = (x) => Math.max(...x) - Math.min(...x);
const lista = (v) => v.map((i) => NOM[i]).join(', ').replace(/, (\S+)$/, ' y $1');

export default {
  titulo: 'Mensajes en un grafo',
  entradilla: 'Cómo aprende una red de los datos que están conectados entre sí.',
  descripcion: 'Diez personas unidas por amistades. En cada vuelta, cada una mezcla su número con la media de sus vecinos. Tras dos vueltas le llega información de los vecinos de sus vecinos, y tras muchas todas acaban casi iguales.',
  controles: [{ id: 'n', etiqueta: 'Persona que seguimos', tipo: 'opciones', valor: '4', opciones: [0, 3, 4, 5, 9].map((i) => [String(i), NOM[i]]) }],
  preparar: ({ n }) => { const i = +n, dos = [...new Set(VEC[i].flatMap((j) => VEC[j]))].filter((j) => j !== i && !VEC[i].includes(j)).sort((a, b) => a - b); return { i, v: VEC[i], dos }; },
  pasos: (v, d) => {
    const x = ESTADOS[0], m = media(x, d.v);
    return [
      { titulo: 'Cada nodo sabe solo lo suyo', dur: 2.4, texto: 'Diez personas y sus amistades. El número es la nota que pone cada una al cine de terror. Queremos que la red use también con quién se relaciona cada cual.' },
      { titulo: 'Los vecinos mandan su dato', dur: 2.6, texto: `${NOM[d.i]} recibe un mensaje de cada vecino: ${lista(d.v)}. Hace la media, que sale ${num(m, 1)}. Con la media da igual cuántos vecinos haya o en qué orden lleguen.` },
      { titulo: 'Mezcla lo recibido con lo suyo', dur: 2.6, texto: `${NOM[d.i]} se queda con la mitad de lo suyo y la mitad de lo que le llega, y pasa de ${x[d.i]} a ${num(ESTADOS[1][d.i], 1)}. Todas las personas lo hacen a la vez. En una red de verdad, los pesos de esa mezcla se aprenden.` },
      { titulo: 'En la segunda vuelta llega más lejos', dur: 3, texto: `${NOM[d.i]} vuelve a preguntar a sus vecinos, que ya habían mezclado lo de los suyos. Así le llega algo de ${lista(d.dos)} sin conocer${d.dos.length > 1 ? 'las' : 'la'}. Cada vuelta amplía el alcance un paso.` },
      { titulo: 'Con demasiadas vueltas, todos iguales', dur: 5, texto: `Tras ${VUELTAS} vueltas, la distancia entre la nota más alta y la más baja pasa de ${num(abanico(INI), 0)} a ${num(abanico(ESTADOS[VUELTAS]), 1)}. Si todos dicen casi lo mismo, ya no se distinguen. Por eso estas redes suelen tener pocas capas.` },
    ];
  },
  alto: (W) => (W < 560 ? 440 : 360),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, R = est ? 19 : 23, aw = est ? W - 2 * R - 40 : Math.min(W * 0.6, 480), ah = est ? 240 : H - 2 * R - 16, P = POS.map(([a, b]) => [R + (est ? 20 : 3) + a * aw, R + 6 + b * ah]);
    const s = f(4) > 0 ? 2 + f(4) ** 1.5 * (VUELTAS - 2) : f(3) > 0 ? 1 + tramo(f(3), 0.55, 0.85) : tramo(f(2), 0.45, 0.85), k = Math.min(VUELTAS - 1, Math.floor(s)), x = ESTADOS[k].map((z, i) => mezcla(z, ESTADOS[k + 1][i], s - k));
    const foco = tramo(f(1), 0, 0.15) * (1 - tramo(f(4), 0, 0.1)), lejos = tramo(f(3), 0, 0.3) * (1 - tramo(f(4), 0, 0.1));
    LADOS.forEach(([a, b], i) => {
      const uno = a === d.i || b === d.i, dos = !uno && [a, b].some((j) => d.v.includes(j)) && [a, b].some((j) => d.dos.includes(j)), q = turno(f(0), i, LADOS.length, 0.7);
      const A = P[a], B = P[b]; g.linea(...A, mezcla(A[0], B[0], q), mezcla(A[1], B[1], q), { color: 'lineaFuerte', grosor: 2, alfa: 0.7 });
      const r = uno ? foco : dos ? lejos : 0; if (r > 0) g.linea(...A, ...B, { color: uno ? 'd2' : 'd3', grosor: 4, alfa: r });
    });
    P.forEach(([px, py], i) => {
      const e = turno(f(0), i, 10, 0.7), uno = d.v.includes(i), dos = d.dos.includes(i), ap = foco * (i === d.i || uno ? 0 : dos ? 1 - lejos : 1);
      const a = e * (1 - 0.6 * ap);
      g.circulo(px, py, R, { relleno: 'panel', alfa: e }); g.circulo(px, py, R, { relleno: 'd1', alfaRelleno: 0.08 + 0.62 * (x[i] / 10), color: 'd1', grosor: 2, alfa: a });
      if (foco > 0 && i === d.i) g.circulo(px, py, R + 3, { color: 'tinta', grosor: 3.5, alfa: foco });
      else if (foco > 0 && (uno || dos)) g.circulo(px, py, R + 1, { color: uno ? 'd2' : 'd3', grosor: 3, alfa: uno ? foco : lejos });
      const nt = num(x[i], s === 0 ? 0 : 1); g.texto(nt, px, py, { alin: 'center', tam: est ? 15 : 17, peso: 700, alfa: a });
      const arriba = POS[i][1] < 0.3; g.texto(NOM[i], px + (POS[i][0] > 0.5 ? 1 : -1) * (R + (est ? 10 : 13)), py + (arriba ? -6 : 6), { alin: 'center', tam: 14, halo: true, peso: 600, color: 'suave', alfa: a });
    });
    // Mensajes que viajan hacia la persona elegida, y antes desde los vecinos de sus vecinos
    const viaje = (q, de, a, c) => { if (q > 0 && q < 1) g.circulo(mezcla(P[de][0], P[a][0], q), mezcla(P[de][1], P[a][1], q), 8, { relleno: c, color: 'fondo', grosor: 2 }); };
    d.v.forEach((j) => viaje(tramo(f(1), 0.2, 0.75), j, d.i, 'd2'));
    if (f(3) > 0) { d.dos.forEach((j) => VEC[j].filter((m) => d.v.includes(m)).forEach((m) => viaje(tramo(f(3), 0.05, 0.35), j, m, 'd3'))); d.v.forEach((j) => viaje(tramo(f(3), 0.35, 0.65), j, d.i, 'd2')); }
    // Panel de cuentas
    const X0 = est ? 4 : aw + 2 * R + 60, y0 = est ? 316 : 40, x1 = ESTADOS[0], m = media(x1, d.v), n = NOM[d.i], fuera = 1 - tramo(f(3), 0, 0.15);
    if (f(1) > 0 && fuera > 0) {
      const q = tramo(f(1), 0.7, 0.95) * fuera, q2 = tramo(f(2), 0, 0.3) * fuera, q3 = tramo(f(2), 0.45, 0.8) * fuera;
      g.texto('Media de los vecinos', X0, y0, { tam: 14, color: 'suave', alfa: q });
      g.texto(`(${d.v.map((j) => x1[j]).join(' + ')}) / ${d.v.length} = ${num(m, 1)}`, X0, y0 + 26, { tam: 18, peso: 600, alfa: q });
      g.texto(`Mitad de ${n}, mitad de la media`, X0, y0 + (est ? 60 : 78), { tam: 14, color: 'suave', alfa: q2 });
      g.texto(`${x1[d.i]} / 2 + ${num(m, 1)} / 2 = ${num(ESTADOS[1][d.i], 1)}`, X0, y0 + (est ? 86 : 104), { tam: 18, peso: 600, alfa: q3 });
    }
    if (f(3) > 0 && f(4) < 0.1) {
      const q = tramo(f(3), 0.1, 0.3) * (1 - tramo(f(4), 0, 0.1));
      [['d2', 'A un paso', d.v], ['d3', 'A dos pasos', d.dos]].forEach(([c, t, v], i) => { const y = y0 + i * (est ? 34 : 64); g.circulo(X0 + 9, y, 8, { color: c, grosor: 3, alfa: q }); g.texto(t, X0 + 26, y, { tam: 15, peso: 600, alfa: q }); g.texto(v.map((j) => NOM[j]).join(', '), est ? X0 + 130 : X0 + 26, est ? y : y + 24, { tam: 16, color: 'suave', alfa: q }); });
    }
    if (f(4) > 0) {
      const q = tramo(f(4), 0.05, 0.15), w = Math.min(230, W - X0 - 48), h = est ? 60 : 130, yb = y0 + (est ? 78 : 180), ps = [];
      g.texto(`Vuelta ${Math.round(s)}`, X0, y0 - (est ? 6 : 10), { tam: 18, peso: 700, alfa: q });
      g.texto(est ? 'De la nota más alta a la más baja' : 'De la más alta a la más baja', est ? X0 + 88 : X0, est ? y0 - 6 : y0 + 16, { tam: est ? 13 : 14, color: 'suave', alfa: q });
      for (let t = 0; t <= s; t += 0.5) { const i = Math.floor(t); ps.push([X0 + (t / VUELTAS) * w, yb - (mezcla(abanico(ESTADOS[i]), abanico(ESTADOS[Math.min(VUELTAS, i + 1)]), t - i) / 10) * h]); }
      g.linea(X0, yb, X0 + w, yb, { color: 'lineaFuerte', alfa: q }); g.camino(ps, { color: 'd4', grosor: 3, alfa: q });
      const [ux, uy] = ps.at(-1); g.circulo(ux, uy, 5, { relleno: 'd4', alfa: q }); g.texto(num(abanico(x), 1), ux + 10, uy - 12, { tam: 16, peso: 700, alfa: q });
    }
  },
};
