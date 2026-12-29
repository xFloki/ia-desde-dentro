import { tramo, turno, mezcla, azar, normal, num, limitar } from '../nucleo/lienzo.js';

// Difusión de verdad en 2D. En vez de una red se usa el denoiser óptimo de este conjunto de puntos,
// que se puede calcular con una fórmula: la media de los datos ponderada por lo compatibles que son con el punto ruidoso.
const N = 260, M = 40, PASTILLA = 0.05;
const FORMAS = {
  corazon: (t) => [16 * Math.sin(t) ** 3 / 13, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 13 + 0.15],
  espiral: (t) => [Math.cos(t * 1.9) * (0.2 + t / 5.2), Math.sin(t * 1.9) * (0.2 + t / 5.2)],
  sonrisa: (t, i) => (i % 10 < 5 ? [1.35 * Math.cos(t), 1.35 * Math.sin(t)] : i % 10 < 8 ? [0.75 * Math.cos(Math.PI + t / 2), 0.1 + 0.8 * Math.sin(Math.PI + t / 2)] : [(i % 10 === 8 ? -0.45 : 0.45) + 0.1 * Math.cos(t * 3), 0.45 + 0.1 * Math.sin(t * 3)]),
};
const abar = (k) => Math.cos((Math.PI / 2) * (0.02 + 0.965 * (k / M))) ** 2;  // señal que queda en el nivel k
const pierde = (k) => limitar(1 - Math.sqrt(abar(k)));
// Rejilla para dibujar datos: 9 × 9 casillas sobre el cuadrado de −1,5 a 1,5.
const G = 9, LADO = 3 / G, casilla = ([x, y]) => limitar(Math.floor((x + 1.5) / LADO), 0, G - 1) + G * limitar(Math.floor((1.5 - y) / LADO), 0, G - 1);
const propias = {}, cache = new Map();
const figura = (forma) => (propias[forma] ??= (() => {
  const r = azar(5), datos = [], ruido = [];
  for (let i = 0; i < N; i++) {
    const [x, y] = FORMAS[forma](2 * Math.PI * ((i * 0.6180339887) % 1), i);
    datos.push([x + PASTILLA * normal(r) * 0.6, y + PASTILLA * normal(r) * 0.6]); ruido.push([normal(r), normal(r)]);
  }
  return { datos, ruido, salida: Array.from({ length: N }, () => [normal(r), normal(r)]), celdas: [...new Set(datos.map(casilla))].sort((a, b) => a - b) };
})());
/** Los datos son los puntos de la figura cuya casilla sigue puesta y diez puntos por cada casilla añadida. */
const calcular = (forma, celdas) => {
  const F = figura(forma), clave = `${forma}${celdas ?? ''}`;
  if (cache.has(clave)) return cache.get(clave);
  if (cache.size > 40) cache.clear();
  const pares = F.datos.map((p, i) => [p, F.ruido[i]]).filter(([p]) => !celdas || celdas.includes(casilla(p)));
  for (const c of celdas ?? []) if (!F.celdas.includes(c)) { const r = azar(100 + c); for (let i = 0; i < 10; i++) pares.push([[-1.5 + ((c % G) + r()) * LADO, 1.5 - (Math.floor(c / G) + r()) * LADO], [normal(r), normal(r)]]); }
  const datos = pares.map((x) => x[0]), ruido = pares.map((x) => x[1]);
  /** Lo compatible que es cada dato con un punto ruidoso, de 0 a 1. */
  const pesos = ([x, y], k) => { const a = Math.sqrt(abar(k)), v = 1 - abar(k) + a * a * PASTILLA ** 2, e = datos.map(([p, q]) => -((x - a * p) ** 2 + (y - a * q) ** 2) / (2 * v)), m = Math.max(...e); return e.map((z) => Math.exp(z - m)); };
  const limpio = (p, k) => { let s = 0, x = 0, y = 0; pesos(p, k).forEach((w, i) => { s += w; x += w * datos[i][0]; y += w * datos[i][1]; }); return [x / s, y / s]; };
  // Generación determinista (DDIM): el camino de un punto desde el ruido hasta los datos
  const viaje = (p) => { const c = [p]; for (let k = M; k > 0; k--) c.push(paso(c.at(-1), k)); return c; };
  const paso = (p, k) => { const a = Math.sqrt(abar(k)), s = Math.sqrt(1 - abar(k)), a2 = Math.sqrt(abar(k - 1)), s2 = Math.sqrt(1 - abar(k - 1)), c = limpio(p, k); return k === 1 ? c : [0, 1].map((j) => a2 * c[j] + s2 * ((p[j] - a * c[j]) / s)); };
  let viajes;
  const d = { datos, ruido, pesos, limpio, viaje, get viajes() { return (viajes ??= F.salida.map(viaje)); } };
  cache.set(clave, d);
  return d;
};
const OJO = [0.45, 0.45];

export default {
  titulo: 'Difusión',
  entradilla: 'Cómo se genera una imagen aprendiendo a quitar ruido, vista con puntos en un plano.',
  descripcion: 'Una nube de puntos con forma se deshace en ruido. Después, puntos nuevos que parten del ruido se ordenan poco a poco hasta recuperar la forma.',
  controles: [{ id: 'forma', etiqueta: 'Datos', tipo: 'opciones', valor: 'corazon', opciones: [['corazon', 'Corazón'], ['espiral', 'Espiral'], ['sonrisa', 'Sonrisa']] },
    { id: 'dibujo', tipo: 'libre', valor: null }, { id: 'nivel', tipo: 'libre', valor: 22 }, { id: 'sonda', tipo: 'libre', valor: [1.05, 0.95] }, { id: 'salida', tipo: 'libre', valor: [-1.5, 0.35] }],
  reto: { texto: 'Con la sonrisa sin retocar, elige un punto de partida que acabe en el ojo de la derecha.', bien: 'Por el camino no se sortea nada, así que la salida decide el destino. Los puntos que parten de fuera se quedan en el contorno y solo unos cuantos de dentro llegan a ese ojo.',
    solucion: { forma: 'sonrisa', dibujo: null, salida: [0.55, 0.5] }, paso: 5, logrado: (v, d) => v.forma === 'sonrisa' && !d.celdas && Math.hypot(OJO[0] - d.meta[0], OJO[1] - d.meta[1]) < 0.17 },
  preparar({ forma, dibujo, nivel, sonda, salida }) {
    const celdas = dibujo?.forma === forma ? dibujo.celdas : null, D = calcular(forma, celdas), mio = D.viaje(salida);
    return { D, forma, celdas, puestas: celdas ?? figura(forma).celdas, nivel, sonda, salida, mio, meta: mio.at(-1), pesos: D.pesos(sonda, nivel), pred: D.limpio(sonda, nivel) };
  },
  pasos: (v, d) => [
    { titulo: 'Los datos tienen una forma', dur: 1.8, texto: 'Cada punto es un ejemplo. En un generador de imágenes, cada foto sería un punto en un espacio de millones de dimensiones, y las fotos creíbles formarían una figura muy concreta dentro de él.', pista: 'Pinta o borra casillas para cambiar los datos.' },
    { titulo: 'Se destruyen con ruido', dur: 5, texto: 'En cada paso se encoge un poco la señal y se suma un poco de ruido al azar. Al final no queda rastro de la figura. Esta parte no se aprende: es solo una fórmula.' },
    { titulo: 'La red aprende a señalar el camino', dur: 2.8, texto: `Aquí queda un ${num(100 * pierde(d.nivel), 0)} % de ruido. Se le enseña un punto ruidoso y se le pide adivinar de dónde venía. Apunta a la media de los datos que encajan, en amarillo. Con mucho ruido encajan casi todos; con poco, solo los cercanos.`, pista: 'Arrastra el punto morado y la barra de ruido.' },
    { titulo: 'Se parte de ruido nuevo', dur: 1.8, texto: 'Para generar se sortean puntos que no vienen de ningún dato. Es puro azar, y cada sorteo distinto dará un resultado distinto. El punto grande lo colocas tú.', pista: 'Arrastra el punto grande para elegir de dónde parte.' },
    { titulo: 'Se quita el ruido poco a poco', dur: 6.5, texto: 'En cada paso se predice el destino, se avanza un poco hacia él y se vuelve a predecir. Primero aparece la silueta general y al final los detalles, igual que en las imágenes.', pista: 'Mueve la salida y mira a qué parte de la figura llega.' },
    { titulo: 'Lo generado se parece a los datos', dur: 2.2, texto: 'En gris, los datos originales; en color, lo generado. Aquí se usa la solución exacta para estos puntos, que casi los copia. Una red de verdad solo se aproxima, y gracias a eso puede crear ejemplos que no había visto.', pista: 'Mueve la salida: siempre acaba sobre los datos.' },
  ],
  alto: (W) => (W < 560 ? W + 40 : 440),
  dibujar(g, { W, H, f, d }) {
    const { D } = d, est = W < 560, cx = W / 2, cy = (H - 34) / 2, e = est ? W / 4.05 : (H - 40) / 3.4, P = ([x, y]) => [cx + x * e, cy - y * e], n = D.datos.length;
    const libre = (px, py) => [+((limitar(px, 12, W - 12) - cx) / e).toFixed(3), +((cy - limitar(py, 12, H - 52)) / e).toFixed(3)];
    const ruidoso = (i, k) => { const a = Math.sqrt(abar(k)), s = Math.sqrt(1 - abar(k)); return [0, 1].map((j) => a * D.datos[i][j] + s * D.ruido[i][j]); };
    const dentro = ([x, y], m = 0) => x > m && x < W - m && y > m && y < H - 40 - m;
    const pinta = (p, color, alfa = 0.85, r = 3.6) => { const q = P(p); if (dentro(q)) g.circulo(...q, r, { relleno: color, alfa }); };
    const ancho = est ? 3 : 3.8, kSel = d.nivel, enRed = f(2) > 0 && f(3) === 0;
    let nivel = 0;
    if (f(0) === 1 && f(1) === 0) for (let c = 0; c < G * G; c++) {
      const z = LADO * e, x = cx - 1.5 * e + (c % G) * z, y = cy - 1.5 * e + Math.floor(c / G) * z, on = d.puestas.includes(c);
      g.caja(x + 1, y + 1, z - 2, z - 2, { relleno: on ? 'd1' : 'panel', alfaRelleno: on ? 0.12 : 0.55, radio: 3 });
      g.zona(x, y, z, z, 'dibujo', (_, pon) => { const q = pon ? [...d.puestas, c].sort((a, b) => a - b) : d.puestas.filter((o) => o !== c); return q.length ? { forma: d.forma, celdas: q } : { forma: d.forma, celdas: d.puestas }; }, { pintar: true, puesto: on, etiqueta: `Fila ${Math.floor(c / G) + 1}, columna ${(c % G) + 1}: ${on ? 'con datos' : 'sin datos'}` });
    }
    if (f(3) === 0) {
      const k = f(2) > 0 ? mezcla(M, kSel, tramo(f(2), 0, 0.4)) : f(1) * M, pf = tramo(f(2), 0.45, 1);
      nivel = k;
      if (enRed) D.datos.forEach((q) => pinta(q, 'lineaFuerte', 0.55 * tramo(f(2), 0.2, 0.45), 2.6));
      for (let i = 0; i < n; i++) pinta(f(1) === 0 ? D.datos[i] : ruidoso(i, k), 'd1', turno(f(0), i, n, 0.97) * (enRed ? 0.85 - 0.55 * tramo(f(2), 0, 0.5) : 0.85), ancho);
      if (pf > 0) {
        for (let i = 0; i < n; i += 13) { const p = ruidoso(i, kSel); if (dentro(P(p), 8)) g.flecha(...P(p), ...P(D.limpio(p, kSel)), { color: 'd2', grosor: 1.5, p: pf, alfa: 0.4, punzon: 6 }); }
        // Los datos que encajan con el punto elegido, y su media
        D.datos.forEach((q, i) => { if (d.pesos[i] > 0.04) g.circulo(...P(q), (est ? 2 : 2.4) + 3 * d.pesos[i], { relleno: 'marcador', color: 'marcadorTinta', grosor: 1, alfa: pf }); });
        const o = P(d.sonda), z = P(d.pred);
        g.flecha(...o, ...z, { color: 'd2', grosor: 4, p: pf, punzon: 13 }); g.circulo(...o, 8, { relleno: 'd2', color: 'fondo', grosor: 2, alfa: pf });
        if (pf === 1) g.asa(...o, 'sonda', libre, { r: 15, etiqueta: 'Punto ruidoso que se enseña a la red' });
      }
    } else {
      const t = f(4) * M, k = Math.min(M - 1, Math.floor(t)), p = tramo(f(5), 0.1, 0.7), sale = tramo(f(3), 0.3, 1), viejo = 1 - tramo(f(3), 0, 0.4);
      const donde = (c) => [0, 1].map((j) => mezcla(c[k][j], c[k + 1][j], t - k)), estela = (c, desde) => [...c.slice(desde, k + 1), donde(c)].map(P).filter((q) => q[1] < H - 36);
      nivel = M - t;
      if (p > 0) for (const q of D.datos) pinta(q, 'lineaFuerte', 0.75 * p, est ? 4.6 : 6);
      if (viejo > 0) { D.datos.forEach((q, i) => { pinta(ruidoso(i, kSel), 'd1', 0.3 * viejo, ancho); pinta(q, 'lineaFuerte', 0.55 * viejo, 2.6); }); }
      D.viajes.forEach((c, i) => {
        // Estela corta de todos y, al llegar, el camino completo de unos pocos
        if (t > 0) { const corta = 1 - tramo(f(4), 0.8, 1), larga = i % 9 === 0 ? 0.35 * tramo(f(4), 0.7, 1) * (1 - p) : 0; if (corta > 0) g.camino(estela(c, Math.max(0, k - 5)), { color: 'd5', grosor: 1.5, alfa: 0.3 * corta }); if (larga > 0) g.camino(estela(c, 0), { color: 'd5', grosor: 1.2, alfa: larga }); }
        pinta(donde(c), 'd5', 0.85 * sale, p > 0 ? mezcla(ancho, est ? 2.2 : 2.8, p) : ancho);
      });
      // El punto que coloca quien lee
      const s = P(d.salida), z = P(donde(d.mio));
      if (t > 0) { const c = estela(d.mio, 0); g.camino(c, { color: 'fondo', grosor: 7, alfa: sale }); g.camino(c, { color: 'tinta', grosor: 2.5, alfa: sale }); g.circulo(...s, 6, { relleno: 'fondo', color: 'tinta', grosor: 2.5 }); }
      g.circulo(...z, est ? 8 : 9, { relleno: 'd5', color: 'tinta', grosor: 3, alfa: sale });
      if ([3, 4, 5].some((q) => f(q) === 1 && f(q + 1) === 0)) g.asa(...s, 'salida', libre, { r: 16, etiqueta: 'Punto de partida' });
    }
    // Medidor de ruido; mientras se enseña a la red, se puede arrastrar
    if (f(1) > 0) {
      const r = pierde(nivel), bw = Math.min(260, W - 130), bx = cx - bw / 2 + 4, y = H - 18, fijo = enRed && f(2) === 1;
      g.texto('Ruido', bx - 14, y, { alin: 'right', color: 'suave' }); g.caja(bx, y - 6, bw, 12, { relleno: 'panel2', radio: 4 }); g.caja(bx, y - 6, bw * r, 12, { relleno: 'd4', radio: 4 });
      g.texto(`${num(100 * r, 0)} %`, bx + bw + 16, y, { peso: 600 });
      if (fijo) g.asa(bx + bw * r, y, 'nivel', (x) => { const q = (x - bx) / bw; let m = 3; for (let k = 3; k <= M; k++) if (Math.abs(pierde(k) - q) < Math.abs(pierde(m) - q)) m = k; return m; }, { eje: 'x', r: 13, paso: 9, etiqueta: `Cantidad de ruido: ${num(100 * r, 0)} %` });
    }
  },
};
