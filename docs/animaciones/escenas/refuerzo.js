import { num, tramo, limitar, azar } from '../nucleo/lienzo.js';

// Q-learning de verdad en un laberinto de 6 × 4. Se guarda la tabla de valores tras cada partida.
const MAPA = ['......', '.##.#.', '....#.', '.#....'].map((f) => [...f]), F = 4, C = 6, INI = [3, 0], META = [0, 5], POZO = [2, 3];
const ACC = [[-1, 0], [0, 1], [1, 0], [0, -1]], GAMMA = 0.9, ALFA = 0.5, PARTIDAS = 150;
const clave = (f, c) => f * C + c;
const mover = ([f, c], [df, dc]) => { const a = f + df, b = c + dc; return a < 0 || b < 0 || a >= F || b >= C || MAPA[a][b] === '#' ? [f, c] : [a, b]; };
const es = (p, q) => p[0] === q[0] && p[1] === q[1];
let memo;
const entrenar = () => {
  if (memo) return memo;
  const r = azar(12), Q = [...Array(F * C)].map(() => [0, 0, 0, 0]), fotos = [Q.map((q) => [...q])], rutas = [];
  for (let e = 0; e < PARTIDAS; e++) {
    let s = INI; const ruta = [s], eps = Math.max(0.1, 1 - e / 60);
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
  for (let t = 0; t < 20 && !es(s, META); t++) { const q = Q[clave(...s)]; s = mover(s, ACC[q.indexOf(Math.max(...q))]); final.push(s); }
  const exito = rutas.findIndex((x) => es(x.at(-1), META));
  return (memo = { fotos, rutas, final, exito });
};

export default {
  titulo: 'Aprendizaje por refuerzo',
  entradilla: 'Cómo se aprende a base de probar, con un premio que solo llega al final.',
  descripcion: 'Un agente recorre un laberinto al azar hasta encontrar el premio. El valor del premio se propaga hacia atrás partida a partida hasta marcar el mejor camino.',
  preparar: entrenar,
  pasos: (v, d) => [
    { titulo: 'Un mundo con reglas sencillas', dur: 1.8, texto: 'El agente (círculo) puede moverse en cuatro direcciones. Llegar a la meta da +1 y caer en el pozo, −1. Todo lo demás da 0, y él no sabe nada de esto.' },
    { titulo: 'Al principio va dando tumbos', dur: 5, texto: `Sin información, prueba al azar. La primera vez que llega a la meta es en la partida ${d.exito + 1}, después de ${d.rutas[d.exito].length - 1} movimientos.` },
    { titulo: 'El premio deja rastro', dur: 2.6, texto: 'Solo la casilla desde la que llegó a la meta sube de valor. La próxima vez que pase por la casilla anterior, esta también subirá, porque lleva a un sitio valioso. Y así hacia atrás.' },
    { titulo: 'El valor se extiende', dur: 7, texto: `Tras ${PARTIDAS} partidas, las casillas que llevan a la meta tienen un valor: cuánto premio se espera desde ahí. Con cada paso de distancia se descuenta un 10 %. Las flechas señalan la mejor dirección conocida.` },
    { titulo: 'Seguir las flechas es la solución', dur: 3, texto: `Yendo siempre a mejor llega en ${d.final.length - 1} movimientos y esquiva el pozo. Durante el entrenamiento seguía probando al azar de vez en cuando: sin explorar, podría quedarse con el primer camino que encontró.` },
  ],
  alto: (W) => { const est = W < 560, L = est ? (W - 8) / C : Math.min(82, (W - 8) / C); return L * F + (est ? 50 : 44); },
  dibujar(g, { W, H, f, d }) {
    const L = Math.min(82, (W - 8) / C), x0 = (W - L * C) / 2, y0 = 4, cen = ([a, b]) => [x0 + (b + 0.5) * L, y0 + (a + 0.5) * L];
    const e = f(3) > 0 ? Math.max(d.exito + 1, Math.round(d.exito + 1 + tramo(f(3), 0, 1) * (PARTIDAS - d.exito - 1))) : f(2) > 0 ? d.exito + 1 : 0;
    const Q = d.fotos[e], prem = f(2) > 0 ? tramo(f(2), 0.2, 0.7) : 0;
    for (let a = 0; a < F; a++) for (let b = 0; b < C; b++) {
      const x = x0 + b * L, y = y0 + a * L, muro = MAPA[a][b] === '#', q = Q[clave(a, b)], v = Math.max(...q), meta = es([a, b], META), pozo = es([a, b], POZO);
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
    else if (f(1) > 0 && f(2) < 0.2) pos = recorrer(d.rutas[d.exito], f(1), 'd2');
    // Al llegar se aparta a la esquina para no tapar «Meta».
    const fin = cen(META), cerca = limitar(1 - Math.hypot(pos[0] - fin[0], pos[1] - fin[1]) / L);
    if (f(3) === 0 || f(4) > 0) g.circulo(pos[0] + cerca * L * 0.36, pos[1] - cerca * L * 0.36, L * (0.17 - 0.06 * cerca), { relleno: 'd2', color: 'panel', grosor: 3, alfa: tramo(f(0), 0.6, 1) * (f(2) > 0 && f(4) === 0 ? 1 - tramo(f(2), 0, 0.2) : 1) });
    if (f(4) === 0 && (f(1) > 0)) g.texto(f(2) === 0 ? `Partida ${d.exito + 1}` : `Partidas jugadas: ${e}`, x0 + 2, H - 14, { peso: 600 });
    if (f(4) > 0) g.texto(`${d.final.length - 1} movimientos`, x0 + 2, H - 14, { peso: 600, alfa: tramo(f(4), 0.8, 1) });
  },
};
const turnoCasilla = (p, a, b) => tramo(p, (a + b) * 0.07, (a + b) * 0.07 + 0.35);
