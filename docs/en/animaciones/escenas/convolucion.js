import { num, tramo, limitar } from '../nucleo/lienzo.js';
import { rejilla } from '../nucleo/piezas.js';

// Un 7 de 8 × 8 píxeles y un filtro de 3 × 3 que lo recorre. Todo se calcula.
const IMG = ['........', '.######.', '.######.', '.....##.', '....##..', '...##...', '...##...', '........'].map((f) => [...f].map((c) => +(c === '#')));
const FILTROS = {
  vertical: { k: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], busca: 'los sitios donde se pasa de vacío a trazo de izquierda a derecha' },
  horizontal: { k: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]], busca: 'los sitios donde se pasa de vacío a trazo de arriba abajo' },
  diagonal: { k: [[-1, 0, 1], [0, 1, 0], [1, 0, -1]], busca: 'trazos inclinados como el del palo del 7' },
};
const EJ = [0, 0], MISMO = (a, b) => JSON.stringify(a) === JSON.stringify(b), FRANJA = IMG.map((_, f) => Array(8).fill(+(f === 3 || f === 4)));

export default {
  titulo: 'Convolución',
  entradilla: 'Cómo encuentra una red bordes y formas pasando una ventana pequeña por la imagen.',
  descripcion: 'Un filtro de tres por tres recorre una imagen de un siete, multiplica y suma en cada posición y forma un mapa que después se resume quedándose con los máximos.',
  controles: [{ id: 'filtro', etiqueta: 'Filtro', tipo: 'opciones', valor: 'vertical', opciones: [['vertical', 'Borde vertical'], ['horizontal', 'Borde horizontal'], ['diagonal', 'Trazo inclinado']] },
    { id: 'img', tipo: 'libre', valor: IMG }, { id: 'pesos', tipo: 'libre', valor: null }, { id: 'mira', tipo: 'libre', valor: null }],
  reto: { texto: 'Con el filtro de borde vertical sin retocar, dibuja algo de al menos 8 píxeles que el filtro no vea: todo el mapa a cero.', bien: 'El filtro resta lo que hay a la izquierda de lo que hay a la derecha. Una franja que cruza toda la imagen es igual a los dos lados, así que siempre da cero.', solucion: { filtro: 'vertical', pesos: null, img: FRANJA }, paso: 3,
    logrado: (v, d) => v.filtro === 'vertical' && !d.propio && v.img.flat().reduce((a, b) => a + b) >= 8 && d.mapa.flat().every((x) => !x) },
  preparar({ filtro, img, pesos, mira }) {
    // Los pesos retocados valen mientras no se elija otro filtro.
    const propio = pesos?.de === filtro && !MISMO(pesos.k, FILTROS[filtro].k), k = propio ? pesos.k : FILTROS[filtro].k, busca = propio ? 'los sitios que encajan con los pesos que has puesto' : FILTROS[filtro].busca, mapa = [...Array(6)].map((_, f) => [...Array(6)].map((_, c) => k.flat().reduce((s, w, i) => s + w * img[f + Math.floor(i / 3)][c + (i % 3)], 0)));
    const relu = mapa.map((f) => f.map((x) => Math.max(0, x))), max = Math.max(1, ...relu.flat()), siete = MISMO(img, IMG);
    const pool = [0, 1, 2].map((f) => [0, 1, 2].map((c) => Math.max(relu[2 * f][2 * c], relu[2 * f][2 * c + 1], relu[2 * f + 1][2 * c], relu[2 * f + 1][2 * c + 1])));
    return { img, propio, siete, mira: mira ?? 35, k, busca, mapa, relu, max, pool };
  },
  pasos: (v, d) => [
    { titulo: 'Una imagen es una tabla de números', dur: 1.8, texto: `${d.siete ? 'Este 7' : 'Tu dibujo'} tiene 8 × 8 píxeles: 1 donde hay trazo y 0 donde no. Una foto en color sería igual, con tres tablas en vez de una.`, pista: 'Dibuja encima: arrastra sobre los píxeles para pintarlos o borrarlos.' },
    { titulo: 'El filtro mira una ventana', dur: 3, texto: `El filtro son nueve pesos. Se coloca sobre nueve píxeles, se multiplica cada pareja y se suma todo. En la primera ventana sale ${num(d.mapa[EJ[0]][EJ[1]], 0)}.`, pista: 'Toca un peso del filtro para cambiarlo entre −1, 0 y 1.' },
    { titulo: 'La misma ventana recorre todo', dur: 7, texto: `Los mismos nueve pesos se usan en las 36 posiciones, y por eso reconoce lo mismo esté donde esté. Este filtro responde alto en ${d.busca}.`, pista: 'Toca una casilla del mapa para ver de qué ventana sale, o cambia el dibujo y los pesos.' },
    { titulo: 'Fuera los negativos', dur: 1.8, texto: 'La función ReLU cambia los negativos por cero. Queda un mapa que solo dice dónde está lo que buscaba el filtro y con cuánta fuerza.', pista: 'Cambia el dibujo o los pesos y mira qué sobrevive.' },
    { titulo: 'Se resume por zonas', dur: 3, texto: 'De cada cuadro de 2 × 2 se guarda el máximo. El mapa se reduce a la mitad y deja de importar un píxel arriba o abajo. Una red apila muchas capas así, y los pesos de los filtros no se eligen a mano: se aprenden.' },
  ],
  alto: (W) => (W < 560 ? 560 : 340),
  dibujar(g, { W, H, f, d, v }) {
    const est = W < 560, L = est ? 27 : Math.min(35, W * 0.052), x0 = est ? 6 : 4, y0 = 34, l2 = est ? 27 : Math.min(38, W * 0.055), x1 = est ? 6 : W - 6 * l2 - 4, y1 = est ? 330 : 34;
    const xk = est ? x0 + 8 * L + 14 : (x0 + 8 * L + x1) / 2 - 45, yk = est ? 60 : 90, lk = est ? Math.min(28, (W - xk) / 3) : 30;
    g.texto('Imagen', x0, 16, { tam: 13, color: 'suave' });
    const pi = tramo(f(0), 0, 0.8);
    rejilla(g, x0, y0, 8, 8, L, (r, c) => (r + c < pi * 16 ? d.img[r][c] * 0.75 : 0));
    if (f(0) > 0.5) for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) g.texto(String(d.img[r][c]), x0 + c * L + L / 2 - 1, y0 + r * L + L / 2 - 1, { alin: 'center', tam: 12, color: d.img[r][c] ? 'panel' : 'suave', alfa: tramo(f(0), 0.5, 1) });

    const p1 = tramo(f(1), 0, 0.4), pos = f(2) > 0 ? limitar(1 + f(2) * 35, 0, 35.999) : 0, n = f(2) === 1 ? d.mira : Math.floor(pos), fr = Math.floor(n / 6), fc = n % 6;
    if (p1 > 0) {
      g.texto('Filtro', xk, yk - 16, { tam: 13, color: 'suave', alfa: p1 });
      d.k.forEach((fila, r) => fila.forEach((w, c) => {
        const x = xk + c * lk, y = yk + r * lk;
        g.caja(x, y, lk - 2, lk - 2, { relleno: w < 0 ? 'd4' : w > 0 ? 'd2' : 'panel', alfaRelleno: w ? 0.28 : 1, color: 'd2', grosor: 1.5, radio: 2, alfa: p1 });
        g.texto(num(w, 0), x + lk / 2 - 1, y + lk / 2 - 1, { alin: 'center', tam: 14, peso: 600, alfa: p1 });
      }));
      if (f(3) < 1) {
        // De la ventana salen los nueve píxeles, pasan por los pesos y acaban en una casilla del mapa.
        const via = tramo(f(1), 0.3, 0.8) * (1 - f(3)), vx = x0 + (fc + 3) * L, vy = y0 + (fr + 1.5) * L, mx = x1 + fc * l2, my = y1 + (fr + 0.5) * l2;
        if (!est) { g.enlace(vx, vy, xk - 3, yk + 1.5 * lk, { color: 'd1', grosor: 3, alfa: 0.7 * via }); g.enlace(xk + 3 * lk + 1, yk + 1.5 * lk, mx - 2, my, { color: 'd5', grosor: 3, alfa: 0.7 * tramo(f(1), 0.5, 1) * (1 - f(3)) }); }
        g.caja(x1 + fc * l2 - 2, y1 + fr * l2 - 2, l2 + 2, l2 + 2, { color: 'tinta', grosor: 3, radio: 3, alfa: tramo(f(1), 0.5, 1) * (1 - f(3)) });
        g.caja(x0 + fc * L - 1, y0 + fr * L - 1, 3 * L, 3 * L, { relleno: 'marcador', alfaRelleno: 0.35, color: 'tinta', grosor: 3, radio: 3, alfa: p1 * (1 - f(3)) });
        const val = d.mapa[fr][fc], ps = tramo(f(1), 0.5, 1);
        g.texto(`suma = ${num(val, 0)}`, xk + 1.5 * lk - 1, yk + 3 * lk + 18, { alin: 'center', peso: 600, tam: est ? 14 : 16, alfa: ps * (1 - f(3)) });
      }
    }
    const quieto = (k) => f(k) === 1 && f(k + 1) === 0;
    if (f(0) === 1 && !quieto(1)) {
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) g.zona(x0 + c * L, y0 + r * L, L - 1, L - 1, 'img', (z, pon) => z.map((q, a) => (a === r ? q.map((p, b) => (b === c ? +pon : p)) : q)), { pintar: true, puesto: !!d.img[r][c], etiqueta: `Píxel de la fila ${r + 1}, columna ${c + 1}` });
      const an = 58; g.texto('Borrar', x0 + 8 * L - an / 2, 15, { alin: 'center', tam: 13, peso: 600 }); g.caja(x0 + 8 * L - an, 3, an, 24, { color: 'lineaFuerte', grosor: 1.5, radio: 4 });
      g.zona(x0 + 8 * L - an, 3, an, 24, 'img', IMG.map((q) => q.map(() => 0)), { etiqueta: 'Borrar el dibujo' });
    }
    if (f(1) === 1) d.k.forEach((q, r) => q.forEach((w, c) => g.zona(xk + c * lk, yk + r * lk, lk - 2, lk - 2, 'pesos', () => ({ de: v.filtro, k: d.k.map((z, a) => z.map((p, b) => (a === r && b === c ? ((p + 2) % 3) - 1 : p))) }), { etiqueta: `Peso ${r * 3 + c + 1} del filtro: ${num(w, 0)}` })));
    if (quieto(2)) d.mapa.forEach((q, r) => q.forEach((z, c) => g.zona(x1 + c * l2, y1 + r * l2, l2 - 2, l2 - 2, 'mira', r * 6 + c, { etiqueta: `Casilla ${r + 1}, ${c + 1} del mapa: ${num(z, 0)}` })));
    // Mapa resultante
    const pm = tramo(f(1), 0.5, 1), hechos = f(1) >= 1 ? Math.floor(pos) + 1 : pm >= 1 ? 1 : 0, sin = tramo(f(3), 0.1, 0.8), pp = tramo(f(4), 0, 0.25);
    g.texto(f(3) > 0.5 ? 'Mapa tras ReLU' : 'Mapa del filtro', x1, y1 - 18, { tam: 13, color: 'suave', alfa: pm });
    if (pm > 0) for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, z = d.mapa[r][c], listo = i < hechos, x = x1 + c * l2, y = y1 + r * l2, ver = z < 0 ? z * (1 - sin) : z;
      g.caja(x, y, l2 - 2, l2 - 2, { relleno: 'panel', color: 'linea', grosor: 1, radio: 2, alfa: pm });
      if (!listo) continue;
      g.caja(x, y, l2 - 2, l2 - 2, { relleno: ver < 0 ? 'd4' : 'd5', alfaRelleno: Math.min(0.6, 0.6 * Math.abs(ver) / d.max), radio: 2 });
      g.texto(num(sin > 0.5 ? Math.max(0, z) : z, 0), x + l2 / 2 - 1, y + l2 / 2 - 1, { alin: 'center', tam: 13, peso: 600 });
    }
    if (pp > 0) {
      const l3 = 30, x3 = est ? W - 3 * l3 - 2 : xk, y3 = est ? y1 + 36 : yk + 3 * lk + 46;
      g.texto('Máximos', x3, y3 - 16, { tam: 13, color: 'suave', alfa: pp });
      d.pool.forEach((fila, r) => fila.forEach((v, c) => {
        const a = tramo(f(4), 0.25 + (r * 3 + c) * 0.07, 0.4 + (r * 3 + c) * 0.07);
        g.caja(x1 + c * 2 * l2 - 1, y1 + r * 2 * l2 - 1, 2 * l2, 2 * l2, { color: 'tinta', grosor: 2, radio: 3, alfa: pp });
        g.caja(x3 + c * l3, y3 + r * l3, l3 - 2, l3 - 2, { relleno: 'panel', color: 'd5', grosor: 1.5, radio: 2, alfa: pp });
        g.caja(x3 + c * l3, y3 + r * l3, l3 - 2, l3 - 2, { relleno: 'd5', alfaRelleno: 0.6 * v / d.max, radio: 2, alfa: a });
        g.texto(num(v, 0), x3 + c * l3 + l3 / 2 - 1, y3 + r * l3 + l3 / 2 - 1, { alin: 'center', tam: 13, peso: 600, alfa: a });
      }));
    }
  },
};
