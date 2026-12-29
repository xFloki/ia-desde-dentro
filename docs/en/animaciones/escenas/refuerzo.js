import { num, tramo, limitar, azar } from '../nucleo/lienzo.js';

// Q-learning de verdad en un laberinto de 6 × 4. Se guarda la tabla de valores tras cada partida.
const F = 4, C = 6, INI = [3, 0], ACC = [[-1, 0], [0, 1], [1, 0], [0, -1]], GAMMA = 0.9, ALFA = 0.5, PARTIDAS = 150;
const MUROS = [7, 8, 10, 16, 19], META0 = [0, 5], POZO0 = [2, 3];
const clave = (f, c) => f * C + c, es = (p, q) => p[0] === q[0] && p[1] === q[1];
const entrenar = ({ muros, meta: META, pozo: POZO, explora }) => {
  const mover = ([f, c], [df, dc]) => { const a = f + df, b = c + dc; return a < 0 || b < 0 || a >= F || b >= C || muros.includes(clave(a, b)) ? [f, c] : [a, b]; };
  const r = azar(12), Q = [...Array(F * C)].map(() => [0, 0, 0, 0]), fotos = [Q.map((q) => [...q])], rutas = [];
  for (let e = 0; e < PARTIDAS; e++) {
    let s = INI; const ruta = [s], eps = explora === 'no' ? 0 : Math.max(0.1, 1 - e / 60);
    for (let t = 0; t < 60; t++) {
      const q = Q[clave(...s)], mejor = Math.max(...q), a = r() < eps ? Math.floor(r() * 4) : q.map((x, i) => [x === mejor ? r() + 1 : 0, i]).sort((x, y) => y[0] - x[0])[0][1];
      const n = mover(s, ACC[a]), fin = es(n, META) || es(n, POZO), premio = es(n, META) ? 1 : es(n, POZO) ? -1 : 0;
      q[a] += ALFA * (premio + (fin ? 0 : GAMMA * Math.max(...Q[clave(...n)])) - q[a]);
      s = n; ruta.push(s); if (fin) break;
    }
    fotos.push(Q.map((x) => [...x])); rutas.push(ruta);
  }
  // Ruta final siguiendo siempre la mejor acción
  let s = INI; const final = [s];
  for (let t = 0; t < 30 && !es(s, META) && !es(s, POZO); t++) { const q = Q[clave(...s)]; if (Math.max(...q) <= 0) break; s = mover(s, ACC[q.indexOf(Math.max(...q))]); final.push(s); }
  // Camino más corto que evita el pozo, para comparar
  const dist = { [clave(...INI)]: 0 }; for (let cola = [INI]; cola.length;) { const p = cola.shift(); if (es(p, POZO)) continue; for (const a of ACC) { const n = mover(p, a); if (dist[clave(...n)] === undefined) { dist[clave(...n)] = dist[clave(...p)] + 1; cola.push(n); } } }
  const exito = rutas.findIndex((x) => es(x.at(-1), META));
  return { fotos, rutas, final, exito, ej: exito < 0 ? 0 : exito, llega: es(final.at(-1), META), corto: dist[clave(...META)], muros, META, POZO, fines: rutas.map((x) => (es(x.at(-1), META) ? 'd5' : es(x.at(-1), POZO) ? 'mal' : 'lineaFuerte')) };
};

export default {
  titulo: 'Aprendizaje por refuerzo',
  entradilla: 'Cómo se aprende a base de probar, con un premio que solo llega al final.',
  descripcion: 'Un agente recorre un laberinto al azar hasta encontrar el premio. El valor del premio se propaga hacia atrás partida a partida hasta marcar el mejor camino.',
  controles: [{ id: 'explora', etiqueta: 'Probar al azar', tipo: 'opciones', valor: 'si', opciones: [['si', 'Mucho al principio, poco después'], ['no', 'Nunca, salvo si duda']] },
    { id: 'muros', tipo: 'libre', valor: MUROS }, { id: 'meta', tipo: 'libre', valor: META0 }, { id: 'pozo', tipo: 'libre', valor: POZO0 }],
  reto: { texto: 'Haz que el agente llegue a la meta por un camino más largo que el más corto posible, y que se quede contento con él.', bien: 'Sin probar cosas nuevas repite el primer camino que le dio premio. Explorar cuesta partidas, pero es la única forma de descubrir que había uno mejor.', solucion: { explora: 'no', muros: [8, 10, 16, 19], meta: [2, 5], pozo: [2, 3] }, paso: 5, logrado: (v, d) => d.llega && d.final.length - 1 > d.corto },
  preparar: entrenar,
  pasos: (v, d) => [
    { titulo: 'Un mundo con reglas sencillas', dur: 1.8, texto: 'El agente (círculo) puede moverse en cuatro direcciones. Llegar a la meta da +1 y caer en el pozo, −1. Todo lo demás da 0, y él no sabe nada de esto.', pista: 'Arrastra la meta o el pozo, y toca una casilla para poner o quitar un muro.' },
    { titulo: 'Al principio va dando tumbos', dur: 5, texto: d.exito < 0 ? `Sin información, prueba al azar. En ${PARTIDAS} partidas no llega nunca a la meta, así que no tiene de qué aprender.` : `Sin información, prueba al azar. La primera vez que llega a la meta es en la partida ${d.exito + 1}, después de ${d.rutas[d.exito].length - 1} ${d.rutas[d.exito].length === 2 ? 'movimiento' : 'movimientos'}.` },
    { titulo: 'El premio deja rastro', dur: 2.6, texto: d.exito < 0 ? 'Como nunca ha encontrado la meta, ninguna casilla sube de valor. Solo aprende, si cae en él, a evitar el pozo.' : 'Solo la casilla desde la que llegó a la meta sube de valor. La próxima vez que pase por la casilla anterior, esta también subirá, porque lleva a un sitio valioso. Y así hacia atrás.' },
    { titulo: 'El valor se extiende', dur: 7, texto: d.exito < 0 ? `Tras ${PARTIDAS} partidas sigue sin haber ni un solo premio. Un premio que no se encuentra no enseña nada.` : `Tras ${PARTIDAS} partidas, las casillas que llevan a la meta tienen un valor: cuánto premio se espera desde ahí. Con cada paso de distancia se descuenta un 10 %. Las flechas señalan la mejor dirección conocida.`, pista: 'Cambia el laberinto y se juegan otra vez las 150 partidas.' },
    { titulo: 'Seguir las flechas es la solución', dur: 3, texto: `${!d.llega ? `Yendo siempre a mejor no llega a la meta${d.corto === undefined ? ': los muros no dejan ningún camino seguro.' : ': no ha aprendido bastante.'}` : `Yendo siempre a mejor llega en ${d.final.length - 1} movimientos${d.final.length - 1 > d.corto ? `, aunque había un camino de ${d.corto}` : ' y esquiva el pozo'}.`} ${v.explora === 'si' ? 'Durante el entrenamiento seguía probando al azar de vez en cuando: sin explorar, podría quedarse con el primer camino que encontró.' : 'Durante el entrenamiento no ha explorado: repite lo primero que le funcionó.'}`, pista: 'Mueve la meta, el pozo o los muros y vuelve a aprender desde cero.' },
  ],
  alto: (W) => { const est = W < 560, L = lado(W); return L * F + (est ? 150 : 20); },
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, L = lado(W), x0 = est ? (W - L * C) / 2 : 2, y0 = 4, { META, POZO, muros } = d, cen = ([a, b]) => [x0 + (b + 0.5) * L, y0 + (a + 0.5) * L];
    const e = f(3) > 0 ? Math.max(d.ej + 1, Math.round(d.ej + 1 + tramo(f(3), 0, 1) * (PARTIDAS - d.ej - 1))) : f(2) > 0 ? d.ej + 1 : 0;
    const Q = d.fotos[e], prem = f(2) > 0 ? tramo(f(2), 0.2, 0.7) : 0;
    for (let a = 0; a < F; a++) for (let b = 0; b < C; b++) {
      const x = x0 + b * L, y = y0 + a * L, muro = muros.includes(clave(a, b)), q = Q[clave(a, b)], v = Math.max(...q), meta = es([a, b], META), pozo = es([a, b], POZO);
      const t = turnoCasilla(f(0), a, b);
      g.caja(x + 1, y + 1, L - 3, L - 3, { relleno: muro ? 'lineaFuerte' : 'panel', color: 'linea', grosor: 1, radio: 4, alfa: t });
      if (muro) continue;
      if (meta || pozo) {
        g.caja(x + 1, y + 1, L - 3, L - 3, { relleno: meta ? 'marcador' : 'mal', alfaRelleno: meta ? 1 : 0.25, color: meta ? 'marcadorTinta' : 'mal', grosor: 2, radio: 4, alfa: t });
        g.texto(meta ? 'Meta' : 'Pozo', x + L / 2, y + L / 2 - 9, { alin: 'center', tam: 14, peso: 600, alfa: t, color: meta ? 'marcadorTinta' : 'tinta' }); g.texto(meta ? '+1' : '−1', x + L / 2, y + L / 2 + 10, { alin: 'center', tam: 15, peso: 700, alfa: t, color: meta ? 'marcadorTinta' : 'tinta' });
        continue;
      }
      if (prem > 0 && v > 0.005) {
        g.caja(x + 1, y + 1, L - 3, L - 3, { relleno: 'd5', alfaRelleno: 0.55 * v, radio: 4, alfa: prem });
        g.texto(num(v), x + L / 2, y + L - 13, { alin: 'center', tam: 13, peso: 600, alfa: prem });
        const [df, dc] = ACC[q.indexOf(v)], [cx, cy] = [x + L / 2, y + L / 2 - 7], s = L * 0.17;
        g.flecha(cx - dc * s, cy - df * s, cx + dc * s, cy + df * s, { color: 'tinta', grosor: 2.5, punzon: 9, alfa: prem });
      }
    }
    // Recorridos
    const recorrer = (ruta, p, color) => {
      const s = p * (ruta.length - 1), i = Math.min(ruta.length - 2, Math.floor(s)), q = limitar(s - i), A = cen(ruta[i]), B = cen(ruta[i + 1]);
      const pos = [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q];
      g.camino([...ruta.slice(Math.max(0, color === 'd5' ? 0 : i - 14), i + 1).map(cen), pos], { color, grosor: color === 'd5' ? 14 : 4, alfa: color === 'd5' ? 0.3 : 0.5 });
      return pos;
    };
    let pos = cen(INI);
    if (f(4) > 0) pos = recorrer(d.final, tramo(f(4), 0.05, 0.95), 'd5');
    else if (f(1) > 0 && f(2) < 0.2) pos = recorrer(d.rutas[d.ej], f(1), 'd2');
    // Al llegar se aparta a la esquina para no tapar «Meta».
    const fin = cen(META), cerca = limitar(1 - Math.hypot(pos[0] - fin[0], pos[1] - fin[1]) / L);
    if (f(3) === 0 || f(4) > 0) g.circulo(pos[0] + cerca * L * 0.36, pos[1] - cerca * L * 0.36, L * (0.17 - 0.06 * cerca), { relleno: 'd2', color: 'panel', grosor: 3, alfa: tramo(f(0), 0.6, 1) * (f(2) > 0 && f(4) === 0 ? 1 - tramo(f(2), 0, 0.2) : 1) });
    // Movimientos de cada partida
    const bx = est ? x0 + 2 : x0 + L * C + 28, by = y0 + L * F - 26 + (est ? 144 : 0), bw = (est ? W - 8 : W - bx - 6), bh = est ? 70 : L * F - 118, ab = tramo(f(1), 0, 0.15);
    if (ab > 0) {
      const jug = f(2) === 0 ? d.ej + (f(1) === 1 ? 1 : 0) : e, cab = by - bh - (est ? 20 : 72);
      g.texto(f(4) > 0 ? (d.llega ? `${d.final.length - 1} movimientos` : 'No llega') : f(2) === 0 ? `Partida ${d.ej + 1}` : `Partidas jugadas: ${e}`, bx, cab, { peso: 700, tam: est ? 15 : 16, alfa: ab });
      if (!est) { g.texto('Movimientos en cada partida', bx, cab + 30, { tam: 13, color: 'suave', alfa: ab }); [['d5', 'meta'], ['mal', 'pozo'], ['lineaFuerte', 'se acaba']].reduce((x, [c, t]) => { g.caja(x, cab + 47, 9, 9, { relleno: c, radio: 1, alfa: ab }); g.texto(t, x + 13, cab + 52, { tam: 13, color: 'suave', alfa: ab }); return x + 25 + g.ancho(t, { tam: 13 }); }, bx); }
      else g.texto('movimientos', W - 6, cab, { alin: 'right', tam: 13, color: 'suave', alfa: ab });
      g.linea(bx, by, bx + bw, by, { color: 'lineaFuerte', grosor: 1.5, alfa: ab });
      const pw = bw / PARTIDAS; for (let i = 0; i < jug; i++) { const h = ((d.rutas[i].length - 1) / 60) * (bh - 6); g.caja(bx + i * pw, by - h, Math.max(1, pw - 0.3), h, { relleno: d.fines[i], radio: 0, alfa: ab }); }
      g.texto('1', bx, by + 14, { tam: 13, color: 'suave', alfa: ab }); g.texto('150', bx + bw, by + 14, { alin: 'right', tam: 13, color: 'suave', alfa: ab });
    }
    // El laberinto se puede rehacer
    if ((f(0) === 1 && f(1) === 0) || (f(3) === 1 && (f(4) === 0 || f(4) === 1))) {
      const libre = (a, b) => !es([a, b], INI) && !es([a, b], META) && !es([a, b], POZO);
      for (let a = 0; a < F; a++) for (let b = 0; b < C; b++) if (libre(a, b)) { const k = clave(a, b), hay = muros.includes(k); g.zona(x0 + b * L + 2, y0 + a * L + 2, L - 5, L - 5, 'muros', (z) => (z.includes(k) ? z.filter((q) => q !== k) : [...z, k]), { puesto: hay, etiqueta: `${hay ? 'Quitar' : 'Poner'} muro en la fila ${a + 1}, columna ${b + 1}` }); }
      for (const [id, p, t] of [['meta', META, 'Meta'], ['pozo', POZO, 'Pozo']]) { const [x, y] = cen(p); g.asa(x, y, id, (px, py) => { const a = limitar(Math.floor((py - y0) / L), 0, F - 1), b = limitar(Math.floor((px - x0) / L), 0, C - 1); return libre(a, b) && !muros.includes(clave(a, b)) ? [a, b] : undefined; }, { r: L * 0.41, paso: L, etiqueta: `${t}, en la fila ${p[0] + 1}, columna ${p[1] + 1}` }); }
    }
  },
};
const lado = (W) => (W < 560 ? (W - 8) / C : Math.min(84, (W * 0.62) / C));
const turnoCasilla = (p, a, b) => tramo(p, (a + b) * 0.07, (a + b) * 0.07 + 0.35);
