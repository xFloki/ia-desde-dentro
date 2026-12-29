import { num, tramo, mezcla, limitar } from '../nucleo/lienzo.js';

// Pérdida = E + A / N^a + B / D^b, con N parámetros y D tokens. Constantes del reajuste de los datos de
// Chinchilla hecho por Besiroglu y otros (2024), https://arxiv.org/abs/2404.10102
const E = 1.8172, A = 482.01, B = 2085.43, a = 0.3478, b = 0.3658;
// Entrenar cuesta unas 6 operaciones por parámetro y token.
const tokens = (n, C) => 10 ** (C - n) / 6, perdida = (n, C) => E + A / 10 ** (n * a) + B / tokens(n, C) ** b;
const optimo = (C) => { let m = 8; for (let n = 8; n <= 12; n += 0.005) if (perdida(n, C) < perdida(m, C)) m = n; return m; };
const LO = 8, HI = 12, CORTO = 8.4, LARGO = 11.6, SUPER = { 21: '²¹', 22: '²²', 23: '²³', 24: '²⁴' };
const cant = (x) => { const [d, s] = x >= 1e12 ? [1e12, 'billones'] : x >= 1e9 ? [1e9, 'mil millones'] : [1e6, 'millones'], z = x / d; return `${z < 9.95 ? num(z, 1) : +z.toPrecision(2)} ${s}`; };

export default {
  titulo: 'Repartir el presupuesto',
  entradilla: 'Con un cómputo fijo hay que elegir: ¿un modelo más grande o más datos?',
  descripcion: 'Una barra de longitud fija se reparte entre parámetros y datos. La curva de error es alta en los dos extremos y tiene el mínimo en medio. Con más presupuesto, el mínimo baja y se desplaza hacia modelos mayores.',
  controles: [
    { id: 'n', etiqueta: 'Tamaño del modelo', min: CORTO, max: LARGO, paso: 0.05, valor: 10.8, formato: (n) => cant(10 ** n) },
    { id: 'C', etiqueta: 'Presupuesto', tipo: 'opciones', valor: '22', opciones: ['21', '22', '23'].map((c) => [c, `10${SUPER[c]} operaciones`]) },
  ],
  preparar: ({ n, C }) => { const o = optimo(+C); return { n, C: +C, o, L: perdida(n, +C), Lo: perdida(o, +C), r: Math.round(tokens(o, +C) / 10 ** o) }; },
  pasos: (v, d) => {
    const dif = d.L - d.Lo;
    return [
      { titulo: 'El presupuesto está cerrado', dur: 2.4, texto: `Tienes 10${SUPER[d.C]} operaciones. Entrenar gasta unas 6 por cada parámetro y cada token, así que lo que pongas en tamaño lo quitas de datos.` },
      { titulo: 'Un modelo pequeño se queda corto', dur: 2.8, texto: `Con ${cant(10 ** CORTO)} de parámetros sobran datos, pero no caben en él todos los patrones. La pérdida mide lo mal que predice la siguiente palabra, y aquí es ${num(perdida(CORTO, d.C))}.` },
      { titulo: 'Uno enorme se queda sin datos', dur: 4, texto: `Con ${cant(10 ** LARGO)} de parámetros solo hay cómputo para leer ${cant(tokens(LARGO, d.C))} de tokens. Tiene mucha capacidad y poco que aprender: ${num(perdida(LARGO, d.C))}.` },
      { titulo: 'El mejor reparto está en medio', dur: 2.4, texto: `El mínimo está en ${cant(10 ** d.o)} de parámetros, con unos ${d.r} tokens por cada uno. Tu reparto da ${num(d.L)} y el mejor, ${num(d.Lo)}. ${dif < 0.005 ? 'Lo has clavado.' : 'Mueve el tamaño hasta alcanzarlo.'}` },
      { titulo: 'Con más presupuesto crecen los dos', dur: 3.2, texto: 'Con diez veces más cómputo conviene triplicar el tamaño y también los datos. Muchos modelos usan aún más datos, porque uno pequeño sale más barato de usar. Las curvas son un ajuste publicado en 2024.' },
    ];
  },
  alto: (W) => (W < 560 ? 420 : 390),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, C = d.C;
    const n = f(4) > 0 || f(3) > 0 ? mezcla(LARGO, d.n, tramo(f(3), 0, 0.5)) : f(2) > 0 ? mezcla(CORTO, LARGO, tramo(f(2), 0, 0.9)) : mezcla(d.n, CORTO, tramo(f(1), 0.15, 0.95));
    // Reparto: en escala logarítmica la barra mide siempre lo mismo
    const p0 = tramo(f(0), 0, 0.5), xb = 4, wb = W - 8, yb = 36, hb = 34, corte = xb + wb * limitar((n - 7) / 6);
    g.texto('Tamaño del modelo', xb, 10, { tam: 14, color: 'suave', alfa: p0 }); g.texto('Datos', xb + wb, 10, { alin: 'right', tam: 14, color: 'suave', alfa: p0 });
    g.caja(xb, yb - 12, (corte - xb - 2) * p0, hb, { relleno: 'd2', radio: 4 }); g.caja(mezcla(xb + wb, corte + 2, p0), yb - 12, (xb + wb - corte - 2) * p0, hb, { relleno: 'd1', radio: 4 });
    const t = tramo(f(0), 0.5, 1);
    g.texto(cant(10 ** n), xb, yb + 36, { tam: est ? 14 : 16, peso: 600, alfa: t }); g.texto(`${cant(tokens(n, C))} de tokens`, xb + wb, yb + 36, { alin: 'right', tam: est ? 14 : 16, peso: 600, alfa: t });
    // Curva
    const p1 = tramo(f(1), 0, 0.15), x0 = est ? 34 : 44, w = W - x0 - 12, y1 = H - 48, y0 = 116, MIN = 1.85, MAX = 3;
    const X = (k) => x0 + ((k - LO) / (HI - LO)) * w, Y = (z) => y1 - ((z - MIN) / (MAX - MIN)) * (y1 - y0);
    const p2 = t * (1 - p1), ye = est ? 170 : 160;
    if (p2 > 0) {
      const L = ['6', '×', cant(10 ** n), '×', cant(tokens(n, C)), '=', `10${SUPER[C]}`];
      if (est) { g.texto(L.slice(0, 3).join(' '), W / 2, ye, { alin: 'center', tam: 19, peso: 600, alfa: p2 }); g.texto(L.slice(3).join(' '), W / 2, ye + 30, { alin: 'center', tam: 19, peso: 600, alfa: p2 }); }
      else g.texto(L.join(' '), W / 2, ye, { alin: 'center', tam: 23, peso: 600, alfa: p2 });
      g.parrafo('La barra está en escala logarítmica: multiplicar un lado por diez obliga a dividir el otro entre diez.', W / 2, ye + (est ? 74 : 44), Math.min(W - 10, 520), { alin: 'center', tam: 15, color: 'suave', interlinea: 21, alfa: p2 });
    }
    if (p1 <= 0) return;
    g.texto('Pérdida', 2, y0 - 16, { tam: 13, color: 'suave', alfa: p1 });
    [2, 2.5, 3].forEach((z) => { g.linea(x0, Y(z), x0 + w, Y(z), { grosor: 1, alfa: p1 }); g.texto(num(z, 1), x0 - 8, Y(z), { alin: 'right', tam: 13, color: 'suave', alfa: p1 }); });
    [[8, '100 mill.'], [9, '1000 mill.'], [10, '10 000 mill.'], [11, '100 000 mill.']].forEach(([k, s]) => { g.linea(X(k), y1, X(k), y1 + 5, { color: 'lineaFuerte', alfa: p1 }); if (!est || k % 2 === 0) g.texto(s, X(k), y1 + 16, { alin: k === 8 ? 'left' : 'center', tam: 13, color: 'suave', alfa: p1 }); });
    g.linea(x0, y1, x0 + w, y1, { color: 'lineaFuerte', alfa: p1 });
    g.texto('Parámetros', x0 + w, y1 + (est ? 36 : 16), { alin: 'right', tam: 13, color: 'suave', alfa: p1 });
    const curva = (c, i, j, o) => { const ps = []; for (let k = 0; k <= 100; k++) { const q = mezcla(i, j, k / 100), z = perdida(q, c); if (z <= MAX) ps.push([X(q), Y(z)]); } g.camino(ps, o); };
    const p5 = tramo(f(4), 0, 0.6), des = f(2) === 0 ? n : CORTO, has = f(2) === 0 ? d.n : f(3) > 0 ? LARGO : Math.max(n, d.n);
    if (has - des > 0.01) curva(C, mezcla(des, LO, p5), mezcla(has, HI, p5), { color: 'd4', grosor: 3.5, alfa: p1 });
    if (p5 > 0) {
      const cs = [21, 22, 23, 24].filter((c) => c !== C);
      for (const c of cs) curva(c, LO, mezcla(LO, HI, p5), { color: 'd4', grosor: 2, alfa: 0.55 });
      const ps = [21, 22, 23, 24].map((c) => [X(optimo(c)), Y(perdida(optimo(c), c))]), q = tramo(f(4), 0.5, 1);
      g.camino(ps, { color: 'd5', grosor: 2.5, raya: [6, 6], alfa: q });
      ps.forEach(([x, y], i) => { g.circulo(x, y, 7, { relleno: 'd5', color: 'fondo', grosor: 2, alfa: q }); g.texto(`10${SUPER[21 + i]}`, x + 9, y - 15, { tam: 14, peso: 600, alfa: q, halo: true }); });
    }
    const m = tramo(f(3), 0.4, 0.9) * (1 - p5);
    if (m > 0) { const x = X(d.o), y = Y(d.Lo); g.circulo(x, y, 10, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2, alfa: m }); g.texto('mínimo', x, y + 24, { alin: 'center', tam: 14, peso: 600, alfa: m }); }
    const v = p1 * (1 - p5), z = perdida(n, C);
    g.circulo(X(n), Y(Math.min(z, MAX)), 7.5, { relleno: 'd4', color: 'fondo', grosor: 2.5, alfa: v });
    g.texto(num(z), X(n), Y(Math.min(z, MAX)) - 20, { alin: 'center', tam: 16, peso: 700, alfa: v, halo: true });
  },
};
