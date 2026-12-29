import { num, tramo, mezcla, limitar } from '../nucleo/lienzo.js';

// Pérdida = E + A / N^a + B / D^b, con N parámetros y D tokens. Constantes del reajuste de los datos de
// Chinchilla hecho por Besiroglu y otros (2024), https://arxiv.org/abs/2404.10102
const E = 1.8172, A = 482.01, B = 2085.43, a = 0.3478, b = 0.3658;
// Entrenar cuesta unas 6 operaciones por parámetro y token.
const tokens = (n, C) => 10 ** (C - n) / 6, perdida = (n, C) => E + A / 10 ** (n * a) + B / tokens(n, C) ** b;
const optimo = (C) => { let m = 8; for (let n = 8; n <= 12; n += 0.005) if (perdida(n, C) < perdida(m, C)) m = n; return m; };
const LO = 8, HI = 12, CORTO = 8.4, LARGO = 11.6, PASO = 0.05, SUPER = { 21: '²¹', 22: '²²', 23: '²³', 24: '²⁴' }, CS = [21, 22, 23, 24];
const cant = (x) => { const [d, s] = x >= 1e12 ? [1e12, 'billones'] : x >= 1e9 ? [1e9, 'mil millones'] : [1e6, 'millones'], z = x / d; return `${z < 9.95 ? num(z, 1) : +z.toPrecision(2)} ${s}`; };
const ajustar = (n) => +limitar(Math.round(n / PASO) * PASO, CORTO, LARGO).toFixed(2);

export default {
  titulo: 'Repartir el presupuesto',
  entradilla: 'Con un cómputo fijo hay que elegir: ¿un modelo más grande o más datos?',
  descripcion: 'Una barra de longitud fija se reparte entre parámetros y datos. La curva de error es alta en los dos extremos y tiene el mínimo en medio. Con más presupuesto, el mínimo baja y se desplaza hacia modelos mayores.',
  controles: [
    { id: 'n', etiqueta: 'Tamaño del modelo', min: CORTO, max: LARGO, paso: PASO, valor: 10.8, formato: (n) => cant(10 ** n) },
    { id: 'C', etiqueta: 'Presupuesto', tipo: 'opciones', valor: '22', opciones: CS.map((c) => [`${c}`, `10${SUPER[c]} operaciones`]) },
  ],
  reto: {
    texto: 'Consigue una pérdida menor de 2,15 con un modelo de menos de 2 mil millones de parámetros.',
    bien: 'Con tan pocos parámetros, la única salida es leer muchos más datos de los que tocaría. Entrenarlo así sale caro para lo que da, pero luego es barato de usar.',
    solucion: { n: 9.25, C: '24' }, paso: 4, logrado: (v, d) => d.L < 2.145 && 10 ** d.n < 2e9,
  },
  preparar: ({ n, C }) => { const o = optimo(+C); return { n, C: +C, o, L: perdida(n, +C), Lo: perdida(o, +C), r: Math.round(tokens(o, +C) / 10 ** o) }; },
  pasos: (v, d) => {
    const dif = d.L - d.Lo;
    return [
      { titulo: 'El presupuesto está cerrado', dur: 2.4, texto: `Tienes 10${SUPER[d.C]} operaciones. Entrenar gasta unas 6 por cada parámetro y cada token, así que lo que pongas en tamaño lo quitas de datos.`, pista: 'Arrastra la frontera de la barra: lo que gana un lado lo pierde el otro.' },
      { titulo: 'Un modelo pequeño se queda corto', dur: 2.8, texto: `Con ${cant(10 ** CORTO)} de parámetros sobran datos, pero no caben en él todos los patrones. La pérdida mide lo mal que predice la siguiente palabra, y aquí es ${num(perdida(CORTO, d.C))}.` },
      { titulo: 'Uno enorme se queda sin datos', dur: 4, texto: `Con ${cant(10 ** LARGO)} de parámetros solo hay cómputo para leer ${cant(tokens(LARGO, d.C))} de tokens. Tiene mucha capacidad y poco que aprender: ${num(perdida(LARGO, d.C))}.` },
      { titulo: 'El mejor reparto está en medio', dur: 2.4, texto: `El mínimo está en ${cant(10 ** d.o)} de parámetros, con unos ${d.r} tokens por cada uno. Tu reparto da ${num(d.L)} y el mejor, ${num(d.Lo)}. ${dif < 0.005 ? 'Lo has clavado.' : `${d.n < d.o ? 'Te sobran datos y te falta modelo' : 'Te sobra modelo y te faltan datos'}.`}`, pista: 'Arrastra la bola por la curva. El color del fondo dice de dónde sale el error.' },
      { titulo: 'Con más presupuesto crecen los dos', dur: 3.2, texto: 'Con diez veces más cómputo conviene triplicar el tamaño y también los datos. Muchos modelos usan aún más datos, porque uno pequeño sale más barato de usar. Las curvas son un ajuste publicado en 2024.', pista: 'Toca un punto verde para cambiar de presupuesto y arrastra tu modelo por su curva.' },
    ];
  },
  alto: (W) => (W < 560 ? 460 : 416),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, C = d.C;
    const n = f(4) > 0 || f(3) > 0 ? mezcla(LARGO, d.n, tramo(f(3), 0, 0.5)) : f(2) > 0 ? mezcla(CORTO, LARGO, tramo(f(2), 0, 0.9)) : mezcla(d.n, CORTO, tramo(f(1), 0.15, 0.95));
    // Reparto: en escala logarítmica la barra mide siempre lo mismo
    const p0 = tramo(f(0), 0, 0.5), xb = 4, wb = W - 8, yb = 24, hb = 34, corte = xb + wb * limitar((n - 7) / 6), libre = (f(0) === 1 && f(1) === 0) || f(3) === 1;
    g.texto('Tamaño del modelo', xb, 10, { tam: 14, color: 'suave', alfa: p0 }); g.texto('Datos', xb + wb, 10, { alin: 'right', tam: 14, color: 'suave', alfa: p0 });
    g.caja(xb, yb, (corte - xb - 2) * p0, hb, { relleno: 'd2', radio: 4 }); g.caja(mezcla(xb + wb, corte + 2, p0), yb, (xb + wb - corte - 2) * p0, hb, { relleno: 'd1', radio: 4 });
    // Una raya por cada multiplicación por diez
    for (let k = 1; k < 6; k++) { const x = xb + (wb * k) / 6; if (Math.abs(x - corte) > 5) g.linea(x, yb + hb - 9, x, yb + hb - 1, { color: 'fondo', grosor: 2, alfa: p0 }); }
    const t = tramo(f(0), 0.5, 1);
    g.texto(cant(10 ** n), xb, yb + 48, { tam: est ? 14 : 16, peso: 600, alfa: t }); g.texto(`${cant(tokens(n, C))} de tokens`, xb + wb, yb + 48, { alin: 'right', tam: est ? 14 : 16, peso: 600, alfa: t });
    if (libre) { g.circulo(corte, yb + hb / 2, 6, { relleno: 'fondo' }); g.asa(corte, yb + hb / 2, 'n', (x) => ajustar(7 + (6 * (x - xb)) / wb), { eje: 'x', r: 15, paso: (wb * PASO) / 6, etiqueta: `Reparto: ${cant(10 ** d.n)} de parámetros y ${cant(tokens(d.n, C))} de tokens` }); }
    // Curva
    const p1 = tramo(f(1), 0, 0.15), x0 = est ? 34 : 44, w = W - x0 - 12, y1 = H - 48, y0 = 146, MIN = E, MAX = 3;
    const X = (k) => x0 + ((k - LO) / (HI - LO)) * w, Y = (z) => y1 - ((z - MIN) / (MAX - MIN)) * (y1 - y0);
    const p2 = t * (1 - p1), ye = 150;
    if (p2 > 0) {
      const L = ['6', '×', cant(10 ** n), '×', cant(tokens(n, C)), '=', `10${SUPER[C]}`];
      if (est) { g.texto(L.slice(0, 3).join(' '), W / 2, ye, { alin: 'center', tam: 19, peso: 600, alfa: p2 }); g.texto(L.slice(3).join(' '), W / 2, ye + 30, { alin: 'center', tam: 19, peso: 600, alfa: p2 }); }
      else g.texto(L.join(' '), W / 2, ye, { alin: 'center', tam: 25, peso: 600, alfa: p2 });
      const ls = g.parrafo('La barra está en escala logarítmica: cada raya multiplica por diez un lado y obliga a dividir el otro entre diez.', W / 2, ye + (est ? 70 : 42), Math.min(W - 10, 540), { alin: 'center', tam: 15, color: 'suave', interlinea: 21, alfa: p2 });
      const xs = est ? 14 : W * 0.2, ws = W - 2 * xs, yr = ye + (est ? 100 : 84) + ls * 21, r = tokens(n, C) / 10 ** n, xr = xs + ws * limitar((Math.log10(r) + 3) / 8);
      g.texto('Tokens por cada parámetro', W / 2, yr - 26, { alin: 'center', tam: 14, peso: 600, alfa: p2 }); g.linea(xs, yr, xs + ws, yr, { color: 'lineaFuerte', grosor: 2, alfa: p2 });
      [[-2, '0,01'], [0, '1'], [2, '100'], [4, '10 000']].forEach(([k, s]) => { const x = xs + (ws * (k + 3)) / 8; g.linea(x, yr - 5, x, yr + 5, { color: 'lineaFuerte', alfa: p2 }); g.texto(s, x, yr + 18, { alin: 'center', tam: 13, color: 'suave', alfa: p2 }); });
      g.circulo(xr, yr, 9, { relleno: r > 1 ? 'd1' : 'd2', color: 'fondo', grosor: 2, alfa: p2 });
      g.texto(r >= 9.95 ? String(+r.toPrecision(2)) : num(r, r < 0.1 ? 3 : 1), limitar(xr, xs + 20, xs + ws - 20), yr + 40, { alin: 'center', tam: 18, peso: 700, alfa: p2 });
    }
    if (p1 <= 0) return;
    g.texto('Pérdida', 2, y0 - 16, { tam: 13, color: 'suave', alfa: p1 });
    [2, 2.5, 3].forEach((z) => { g.linea(x0, Y(z), x0 + w, Y(z), { grosor: 1, alfa: p1 }); g.texto(num(z, 1), x0 - 8, Y(z), { alin: 'right', tam: 13, color: 'suave', alfa: p1 }); });
    [[8, '100 mill.'], [9, '1000 mill.'], [10, '10 000 mill.'], [11, '100 000 mill.']].forEach(([k, s]) => { g.linea(X(k), y1, X(k), y1 + 5, { color: 'lineaFuerte', alfa: p1 }); if (!est || k % 2 === 0) g.texto(s, X(k), y1 + 16, { alin: k === 8 ? 'left' : 'center', tam: 13, color: 'suave', alfa: p1 }); });
    g.linea(x0, y1, x0 + w, y1, { color: 'lineaFuerte', alfa: p1 });
    g.texto('Parámetros', x0 + w, y1 + (est ? 36 : 16), { alin: 'right', tam: 13, color: 'suave', alfa: p1 });
    const puntos = (F, i, j) => { const ps = []; for (let k = 0; k <= 100; k++) { const q = mezcla(i, j, k / 100), z = F(q); if (z <= MAX) ps.push([X(q), Y(z)]); } return ps; };
    const curva = (c, i, j, o) => g.camino(puntos((q) => perdida(q, c), i, j), o);
    const p5 = tramo(f(4), 0, 0.6), des = f(2) === 0 ? n : CORTO, has = f(2) === 0 ? d.n : f(3) > 0 ? LARGO : Math.max(n, d.n), i0 = mezcla(des, LO, p5), i1 = mezcla(has, HI, p5);
    // Las dos partes evitables del error: falta de tamaño (abajo) y falta de datos (encima). La base es el suelo E.
    if (i1 - i0 > 0.01) {
      const z1 = p1 * (1 - p5), suelo = (q) => E + A / 10 ** (q * a), tam = puntos(suelo, i0, i1), base = puntos((q) => (perdida(q, C) > MAX ? 9 : suelo(q)), i0, i1), tot = puntos((q) => perdida(q, C), i0, i1);
      if (z1 > 0 && tam.length > 1 && tot.length > 1) {
        g.camino([[tam[0][0], y1], ...tam, [tam.at(-1)[0], y1]], { cerrar: true, relleno: 'd2', alfaRelleno: 0.24, alfa: z1 }); g.camino([...base, ...[...tot].reverse()], { cerrar: true, relleno: 'd1', alfaRelleno: 0.24, alfa: z1 });
const an = g.ancho('faltan datos', { tam: 13 }), am = g.ancho('falta modelo', { tam: 13 }), xl = x0 + w - an;
        [[xl, 'faltan datos', 'd1'], [xl - am - 34, 'falta modelo', 'd2']].forEach(([x, s, c]) => { g.caja(x - 18, 98, 12, 12, { relleno: c, alfaRelleno: 0.45, radio: 3, alfa: z1 }); g.texto(s, x, 104, { tam: 13, color: 'suave', alfa: z1 }); });
      }
      curva(C, i0, i1, { color: 'd4', grosor: 3.5, alfa: p1 });
    }
    const ver5 = f(4) === 1;
    if (p5 > 0) {
      for (const c of CS) if (c !== C) curva(c, LO, mezcla(LO, HI, p5), { color: 'd4', grosor: 2, alfa: 0.45 });
      const ps = CS.map((c) => [X(optimo(c)), Y(perdida(optimo(c), c))]), q = tramo(f(4), 0.5, 1);
      g.camino(ps, { color: 'd5', grosor: 2.5, raya: [6, 6], alfa: q });
      ps.forEach(([x, y], i) => {
        const si = CS[i] === C; g.circulo(x, y, si ? 10 : 7, { relleno: 'd5', color: si ? 'tinta' : 'fondo', grosor: si ? 3 : 2, alfa: q }); g.texto(`10${SUPER[21 + i]}`, x + 9, y - 17, { tam: 14, peso: si ? 750 : 600, alfa: q, halo: true });
        if (ver5) g.zona(x - 17, y - 17, 34, 34, 'C', `${CS[i]}`, { redonda: true, puesto: si, etiqueta: `Presupuesto de diez elevado a ${CS[i]} operaciones`, nota: `Mejor reparto con 10${SUPER[CS[i]]}: ${cant(10 ** optimo(CS[i]))} de parámetros y ${cant(tokens(optimo(CS[i]), CS[i]))} de tokens. Pérdida ${num(perdida(optimo(CS[i]), CS[i]))}.` });
      });
    }
    const m = tramo(f(3), 0.4, 0.9) * (1 - p5), xo = X(d.o), yo = Y(d.Lo), z = perdida(n, C), xn = X(n), yn = Y(Math.min(z, MAX)), cerca = Math.abs(xn - xo) < (est ? 44 : 52);
    if (m > 0) {
      // Lo que se pierde por no estar en el mínimo
      if (yo - yn > 5) { g.linea(xo, yo, xn, yo, { color: 'tinta', grosor: 1.5, raya: [4, 4], alfa: m }); if (z <= MAX) g.linea(xn, yn, xn, yo, { color: 'mal', grosor: 4, alfa: m }); }
      g.circulo(xo, yo, 10, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2, alfa: m }); g.texto('mínimo', xo, yo + 24, { alin: 'center', tam: 14, peso: 600, alfa: m });
    }
    const v = p1 * (ver5 ? 1 : 1 - tramo(f(4), 0, 0.2));
    g.circulo(xn, yn, 7.5, { relleno: 'd4', color: 'fondo', grosor: 2.5, alfa: v });
    if (!(ver5 && (cerca || z > MAX))) g.texto(z > MAX ? `${num(z)}, fuera` : num(z), limitar(xn, x0 + 40, x0 + w - 30), z > MAX ? yn + 27 : yn - (libre ? 27 : 20), { alin: 'center', tam: 16, peso: 700, alfa: v, halo: true });
    if (libre) g.asa(xn, yn, 'n', (x) => ajustar(LO + ((x - x0) / w) * (HI - LO)), { eje: 'x', r: 15, paso: (w * PASO) / (HI - LO), etiqueta: `Tu modelo: ${cant(10 ** d.n)} de parámetros, pérdida ${num(d.L)}` });
  },
};
