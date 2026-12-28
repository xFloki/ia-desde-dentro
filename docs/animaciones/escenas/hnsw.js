import { num, tramo, limitar, azar, mezcla } from '../nucleo/lienzo.js';

// Un índice HNSW pequeño y real: 90 puntos en 3 niveles, cada uno unido a sus vecinos, con búsqueda voraz de arriba abajo.
const N = 90, NIV = 3, r = azar(17), PTS = [], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
while (PTS.length < N) { const p = [r(), r()]; if (PTS.every((q) => dist(p, q) > 0.055)) PTS.push(p); }
const nivel = PTS.map((_, i) => (i < 6 ? 2 : i < 26 ? 1 : 0));   // un punto de nivel 2 está también en los niveles 1 y 0
const ARISTAS = [...Array(NIV)].map((_, n) => {
  const ids = PTS.map((_, i) => i).filter((i) => nivel[i] >= n), v = Object.fromEntries(ids.map((i) => [i, new Set()]));
  for (const i of ids) [...ids].filter((j) => j !== i).sort((a, b) => dist(PTS[i], PTS[a]) - dist(PTS[i], PTS[b])).slice(0, n ? 3 : 4).forEach((j) => { v[i].add(j); v[j].add(i); });
  return { ids, v };
});
const CONSULTAS = { a: [0.83, 0.2], b: [0.2, 0.72], c: [0.55, 0.5] };
const buscar = (q) => {
  const ruta = [], vistos = new Set([0]); let act = 0;
  for (let n = NIV - 1; n >= 0; n--) {
    const camino = [act];
    for (;;) { const vs = [...ARISTAS[n].v[act]]; vs.forEach((x) => vistos.add(x)); const m = vs.sort((a, b) => dist(PTS[a], q) - dist(PTS[b], q))[0]; if (m === undefined || dist(PTS[m], q) >= dist(PTS[act], q)) break; act = m; camino.push(act); }
    ruta[n] = camino;
  }
  const real = PTS.map((p, i) => [dist(p, q), i]).sort((a, b) => a[0] - b[0])[0][1];
  return { ruta, vistos: vistos.size, hallado: act, real };
};

export default {
  titulo: 'Búsqueda con HNSW',
  entradilla: 'Cómo se encuentra el vector más parecido entre millones sin compararlos todos.',
  descripcion: 'Noventa puntos en tres niveles. La búsqueda entra por el nivel con pocos puntos, salta hacia la consulta, baja de nivel y termina junto al punto más cercano.',
  controles: [{ id: 'q', etiqueta: 'Consulta', tipo: 'opciones', valor: 'b', opciones: [['a', 'Arriba a la derecha'], ['b', 'Abajo a la izquierda'], ['c', 'En el centro']] }],
  preparar: ({ q }) => ({ q: CONSULTAS[q], ...buscar(CONSULTAS[q]) }),
  pasos: (v, d) => [
    { titulo: 'Compararlo con todos funciona, pero tarda', dur: 2.6, texto: 'Cada punto es un documento convertido en vector y la estrella es la pregunta. Medir la distancia a los 90 da la respuesta exacta. Con cien millones de documentos, hacerlo en cada pregunta sería demasiado lento.' },
    { titulo: 'Se construye una red por niveles', dur: 2.8, texto: 'Todos los puntos están en el nivel de abajo, unidos a sus vecinos. Unos pocos suben al siguiente, y menos aún al último. Es como un mapa con autopistas, carreteras y calles.' },
    { titulo: 'Se empieza por las autopistas', dur: 2.8, texto: `Arriba hay 6 puntos con enlaces largos. Desde el de entrada se salta siempre al vecino más cercano a la estrella${d.ruta[2].length > 1 ? `. Aquí ${d.ruta[2].length === 2 ? 'basta un salto' : `son ${d.ruta[2].length - 1} saltos`}` : ', y aquí ya se está en el mejor'}. Cuando ninguno mejora, se baja.` },
    { titulo: 'Se baja y se afina', dur: 2.8, texto: `En el nivel intermedio se continúa desde el mismo punto, con más vecinos y saltos más cortos. ${d.ruta[1].length === 1 ? 'Aquí ninguno mejora, así que se sigue bajando.' : `Aquí ${d.ruta[1].length === 2 ? 'hay un salto' : `hay ${d.ruta[1].length - 1} saltos`} más.`}` },
    { titulo: 'Se termina en las calles', dur: 2.8, texto: `En el nivel de abajo quedan los últimos saltos. Se han medido ${d.vistos} distancias en vez de 90. ${d.hallado === d.real ? 'El punto encontrado es de verdad el más cercano.' : 'Pero el punto encontrado no es el más cercano de verdad: se ha quedado atascado cerca.'}` },
    { titulo: 'Rápido a cambio de no ser exacto', dur: 1.8, texto: 'Ir siempre al mejor vecino puede acabar en un callejón. Por eso los índices reales guardan varios candidatos a la vez: con más candidatos aciertan más y tardan más. La ventaja crece con el número de vectores.' },
  ],
  alto: (W) => (W < 560 ? 3 * 190 + 40 : Math.min(330, W / 3 + 60)),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, l = est ? Math.min(W - 90, 260) : (W - 36) / 3 - 6, hh = est ? 158 : H - 74;
    const caja = (n) => (est ? [70, 28 + (n ? (2 - n) * 192 : 384 * tramo(f(1), 0, 0.3))] : [6 + (2 - n) * (l + 18), 30]);
    const P = (n, i) => { const [x, y] = caja(n), p = Array.isArray(i) ? i : PTS[i]; return [x + 10 + p[0] * (l - 20), y + 10 + p[1] * (hh - 20)]; };
    const NOMBRES = ['Nivel 0: todos', 'Nivel 1: algunos', 'Nivel 2: muy pocos'], p1 = tramo(f(1), 0.3, 0.7);
    const fase = [f(4), f(3), f(2)];
    const estrella = (x, y, a) => { const ps = []; for (let k = 0; k < 10; k++) { const R = k % 2 ? 4.5 : 11, t = -Math.PI / 2 + (k * Math.PI) / 5; ps.push([x + R * Math.cos(t), y + R * Math.sin(t)]); } g.camino(ps, { cerrar: true, relleno: 'marcador', color: 'marcadorTinta', grosor: 1.5, alfa: a }); };
    for (let n = 0; n < NIV; n++) {
      const [x, y] = caja(n), a = n ? p1 : 1, act = fase[n] > 0 && (n === 0 || fase[n - 1] === 0);
      if (a <= 0) continue;
      g.caja(x, y, l, hh, { relleno: 'panel', color: act ? 'tinta' : 'linea', grosor: act ? 2.5 : 1.5, alfa: a });
      if (est) g.parrafo(NOMBRES[n], 0, y + 12, 64, { tam: 13, color: 'suave', alfa: a, interlinea: 16 }); else g.texto(NOMBRES[n], x, y - 14, { tam: 13, color: 'suave', alfa: a });
      const { ids, v } = ARISTAS[n], pl = tramo(f(1), 0.4, 1);
      if (pl > 0) for (const i of ids) for (const j of v[i]) if (i < j) { const A = P(n, i), B = P(n, j); g.linea(...A, mezcla(A[0], B[0], pl), mezcla(A[1], B[1], pl), { grosor: 1.2, color: 'lineaFuerte', alfa: 0.5 }); }
      if (f(0) > 0 && f(1) === 0 && n === 0) { const c = f(0) >= 1 ? N : Math.floor(f(0) * N); for (let i = 0; i < c; i++) g.linea(...P(0, d.q), ...P(0, i), { color: 'd4', grosor: 1, alfa: f(0) >= 1 ? 0.25 : 0.4 }); }
      estrella(...P(n, d.q), n ? tramo(f(1), 0.6, 1) : 1);
      const cam = d.ruta[n], av = tramo(fase[n], 0.1, 0.85) * Math.max(1, cam.length - 1), ini = fase[n] > 0;
      for (const i of ids) g.circulo(...P(n, i), 3.5, { relleno: 'd1', alfa: a });
      if (ini) {
        for (let k = 0; k + 1 < cam.length; k++) { const q = limitar(av - k); if (q > 0) { const A = P(n, cam[k]), B = P(n, cam[k + 1]); g.flecha(...A, ...B, { color: 'd2', grosor: 3, p: q }); } }
        const k = cam.length > 1 ? Math.min(cam.length - 1, Math.floor(av)) : 0;
        g.circulo(...P(n, cam[k]), 7, { relleno: n === 0 && fase[0] >= 1 ? 'd5' : 'd2', color: 'panel', grosor: 2 });
      }
      // La bajada: el mismo punto en el nivel siguiente
      if (n < 2 && fase[n] > 0 && fase[n] < 0.3) { const A = P(n + 1, cam[0]), B = P(n, cam[0]); g.linea(...A, ...B, { color: 'd2', raya: [5, 5], grosor: 2, alfa: 1 - fase[n] / 0.3 }); }
    }
    const y = est && f(1) === 0 ? 210 : H - 18, total = f(2) === 0 ? Math.floor(Math.min(1, f(0)) * N) : null;
    if (f(1) === 0) g.texto(`Distancias medidas: ${total} de ${N}`, 6, y, { peso: 600, alfa: tramo(f(0), 0, 0.2) });
    else if (f(4) >= 1) g.texto(`Distancias medidas: ${d.vistos} de ${N}`, 6, y, { peso: 600 });
    if (f(1) === 0 && est) g.parrafo('Fuerza bruta: medir todas las distancias y quedarse con la menor.', 6, 250, W - 20, { tam: 16, color: 'suave', interlinea: 24 });
    if (f(1) === 0 && !est) { const [x] = caja(2); g.parrafo('Fuerza bruta: medir todas las distancias y quedarse con la menor.', x, 60, l * 1.6, { tam: 16, color: 'suave', interlinea: 24 }); }
  },
};
