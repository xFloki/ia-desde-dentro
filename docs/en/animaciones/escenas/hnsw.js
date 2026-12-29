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
const buscar = (q, ef) => {
  const D = PTS.map((p) => dist(p, q)), ruta = [], vistos = new Set([0]), abajo = new Set(); let act = 0;
  for (let n = NIV - 1; n >= 0; n--) {
    const camino = [act]; if (!n) abajo.add(act);
    if (n || ef === 1) for (;;) { let m = act; for (const x of ARISTAS[n].v[act]) { vistos.add(x); if (!n) abajo.add(x); if (D[x] < D[m]) m = x; } if (m === act) break; act = m; camino.push(act); }
    else {
      // Con varios candidatos: se abre siempre el mejor pendiente y se guardan los ef mejores.
      const de = { [act]: null }; let cola = [act], mejores = [act];
      while (cola.length) {
        cola.sort((a, b) => D[a] - D[b]); const x = cola.shift();
        if (mejores.length >= ef && D[x] > D[mejores.at(-1)]) break;
        for (const y of ARISTAS[0].v[x]) if (!(y in de)) { de[y] = x; vistos.add(y); abajo.add(y); if (mejores.length < ef || D[y] < D[mejores.at(-1)]) { cola.push(y); mejores = [...mejores, y].sort((a, b) => D[a] - D[b]).slice(0, ef); } }
      }
      act = mejores[0]; const c = [act]; while (de[c[0]] !== null) c.unshift(de[c[0]]); camino.splice(0, 1, ...c);
    }
    ruta[n] = camino;
  }
  return { ruta, vistos: vistos.size, abajo: [...abajo], hallado: act, real: D.indexOf(Math.min(...D)), D };
};
// Mapa de preguntas: en cada casilla del plano, ¿la búsqueda encuentra de verdad el más cercano?
const M = 48, mapas = {}, mapa = (ef) => (mapas[ef] ??= [...Array(M * M)].map((_, k) => { const b = buscar([((k % M) + 0.5) / M, (Math.floor(k / M) + 0.5) / M], ef); return b.hallado !== b.real; }));
const fallos = (ef) => { const k = mapa(ef).filter(Boolean).length; return k ? (k / (M * M) < 0.001 ? 'menos del 0,1 % del plano' : `el ${num((100 * k) / (M * M), 1)} % del plano`) : 'aquí no queda ninguna'; };
const saltos = (c) => c.length - 1;

export default {
  titulo: 'Búsqueda con HNSW',
  entradilla: 'Cómo se encuentra el vector más parecido entre millones sin compararlos todos.',
  descripcion: 'Noventa puntos en tres niveles. La búsqueda entra por el nivel con pocos puntos, salta hacia la consulta, baja de nivel y termina junto al punto más cercano.',
  controles: [{ id: 'q', tipo: 'libre', valor: [0.2, 0.72] }, { id: 'ef', etiqueta: 'Candidatos que se guardan abajo', tipo: 'opciones', valor: '1', opciones: [['1', '1 (solo el mejor)'], ['3', '3'], ['8', '8']] }],
  reto: {
    texto: 'Encuentra una pregunta con la que la búsqueda falle incluso guardando 3 candidatos.',
    bien: 'Ahí el punto bueno está cerca en el plano, pero no en la red: para llegar hay que alejarse primero, y con tres candidatos ese rodeo se descarta. Con más candidatos es más fácil que se explore.',
    solucion: { q: [0.36, 0.26], ef: '3' }, paso: 6, logrado: (v, d) => d.falla3,
  },
  preparar: ({ q, ef }) => { const b = buscar(q, +ef), c = buscar(q, 3); return { q, ef: +ef, ...b, falla: b.D[b.hallado] > b.D[b.real], falla3: c.D[c.hallado] > c.D[c.real] }; },
  pasos: (v, d) => [
    { titulo: 'Compararlo con todos funciona, pero tarda', dur: 2.6, texto: 'Cada punto es un documento convertido en vector y la estrella es la pregunta. Medir la distancia a los 90 da la respuesta exacta. Con cien millones de documentos, hacerlo en cada pregunta sería demasiado lento.', pista: 'Arrastra la estrella: haría falta medirlo todo otra vez.' },
    { titulo: 'Se construye una red por niveles', dur: 2.8, texto: 'Todos los puntos están en el nivel de abajo, unidos a sus vecinos. Unos pocos suben al siguiente, y menos aún al último. Es como un mapa con autopistas, carreteras y calles.' },
    { titulo: 'Se empieza por las autopistas', dur: 2.8, texto: `Arriba hay 6 puntos con enlaces largos. Desde el de entrada se salta siempre al vecino más cercano a la estrella${saltos(d.ruta[2]) ? `. Aquí ${saltos(d.ruta[2]) === 1 ? 'basta un salto' : `son ${saltos(d.ruta[2])} saltos`}` : ', y aquí ya se está en el mejor'}. Cuando ninguno mejora, se baja.`, pista: 'Arrastra la estrella y mira cómo cambia la ruta.' },
    { titulo: 'Se baja y se afina', dur: 2.8, texto: `En el nivel intermedio se continúa desde el mismo punto, con más vecinos y saltos más cortos. ${!saltos(d.ruta[1]) ? 'Aquí ninguno mejora, así que se sigue bajando.' : `Aquí ${saltos(d.ruta[1]) === 1 ? 'hay un salto' : `hay ${saltos(d.ruta[1])} saltos`} más.`}`, pista: 'Arrastra la estrella y mira dónde se retoma la búsqueda.' },
    { titulo: 'Se termina en las calles', dur: 2.8, texto: `En el nivel de abajo ${saltos(d.ruta[0]) ? 'quedan los últimos saltos' : 'ya no hace falta saltar'}. Se han medido ${d.vistos} distancias en vez de 90. ${!d.falla ? 'El punto encontrado es de verdad el más cercano.' : 'Pero el punto encontrado no es el más cercano de verdad: se ha quedado atascado cerca.'}`, pista: 'Arrastra la estrella. Las líneas rojas son las distancias que se miden en este nivel.' },
    { titulo: 'Rápido a cambio de no ser exacto', dur: 1.8, texto: `Ir siempre al mejor vecino puede acabar en un callejón. Por eso los índices reales guardan varios candidatos a la vez: suelen acertar más y tardan más. En rojo, las preguntas que fallan con ${d.ef === 1 ? 'uno solo' : d.ef}: ${fallos(d.ef)}.`, pista: d.ef === 8 ? 'Baja el número de candidatos y mira cómo vuelven los fallos.' : 'Cambia el número de candidatos y lleva la estrella a una mancha roja.' },
  ],
  alto: (W) => (W < 560 ? 3 * 190 + 40 : Math.min(330, W / 3 + 60)),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, l = est ? Math.min(W - 72, 260) : (W - 36) / 3 - 6, hh = est ? 158 : H - 74;
    const caja = (n) => (est ? [68, 28 + (n ? (2 - n) * 192 : 384 * tramo(f(1), 0, 0.3))] : [6 + (2 - n) * (l + 18), 30]);
    const P = (n, i) => { const [x, y] = caja(n), p = Array.isArray(i) ? i : PTS[i]; return [x + 10 + p[0] * (l - 20), y + 10 + p[1] * (hh - 20)]; };
    const NOMBRES = ['Nivel 0: todos', 'Nivel 1: algunos', 'Nivel 2: muy pocos'], p1 = tramo(f(1), 0.3, 0.7), fase = [f(4), f(3), f(2)];
    const estrella = (x, y, a) => { const ps = []; for (let k = 0; k < 10; k++) { const R = k % 2 ? 4.5 : 11, t = -Math.PI / 2 + (k * Math.PI) / 5; ps.push([x + R * Math.cos(t), y + R * Math.sin(t)]); } g.camino(ps, { cerrar: true, relleno: 'marcador', color: 'marcadorTinta', grosor: 1.5, alfa: a }); };
    for (let n = 0; n < NIV; n++) {
      const [x, y] = caja(n), a = n ? p1 : 1, act = fase[n] > 0 && (n === 0 || fase[n - 1] === 0);
      if (a <= 0) continue;
      g.caja(x, y, l, hh, { relleno: 'panel', color: act ? 'tinta' : 'linea', grosor: act ? 2.5 : 1.5, alfa: a });
      if (est) g.parrafo(NOMBRES[n], 0, y + 12, 64, { tam: 13, color: 'suave', alfa: a, interlinea: 16 }); else g.texto(NOMBRES[n], x, y - 14, { tam: 13, color: 'suave', alfa: a });
      // Mapa de fallos, columna a columna
      if (n === 0 && f(5) > 0) { const m = mapa(d.ef), cw = (l - 20) / M, ch = (hh - 20) / M; for (let k = 0; k < M * M; k++) if (m[k] && (k % M) / M < f(5) * 1.2) g.c.globalAlpha = 0.42, g.c.fillStyle = g.color('mal'), g.c.fillRect(x + 10 + (k % M) * cw, y + 10 + Math.floor(k / M) * ch, cw + 0.4, ch + 0.4); g.c.globalAlpha = 1; }
      const { ids, v } = ARISTAS[n], pl = tramo(f(1), 0.4, 1);
      if (pl > 0) for (const i of ids) for (const j of v[i]) if (i < j) { const A = P(n, i), B = P(n, j); g.linea(...A, mezcla(A[0], B[0], pl), mezcla(A[1], B[1], pl), { grosor: 1.2, color: 'lineaFuerte', alfa: 0.5 }); }
      if (f(0) > 0 && f(1) < 0.3 && n === 0) { const c = Math.floor(Math.min(1, f(0) / 0.9) * N); for (let i = 0; i < c; i++) g.linea(...P(0, d.q), ...P(0, i), { color: 'd4', grosor: 1, alfa: (f(0) >= 1 ? 0.28 : 0.45) * (1 - f(1) / 0.3) }); }
      const cam = d.ruta[n], av = tramo(fase[n], 0.1, 0.85) * Math.max(1, cam.length - 1), ini = fase[n] > 0;
      // Lo único que se mide abajo, para compararlo con el primer paso
      if (n === 0 && ini) { const z = tramo(f(4), 0.2, 0.9) * d.abajo.length; d.abajo.forEach((i, k) => k < z && g.linea(...P(0, d.q), ...P(0, i), { color: 'd4', grosor: 1.2, alfa: 0.5 })); }
      for (const i of ids) g.circulo(...P(n, i), n ? 4.5 : 3.5, { relleno: 'd1', alfa: a });
      if (f(0) >= 0.95 && f(1) < 0.3 && n === 0) g.circulo(...P(0, d.real), 7, { relleno: 'd5', color: 'panel', grosor: 2, alfa: 1 - f(1) / 0.3 });
      if (ini) {
        for (let k = 0; k + 1 < cam.length; k++) { const q = limitar(av - k); if (q > 0) { const A = P(n, cam[k]), B = P(n, cam[k + 1]); g.flecha(...A, ...B, { color: 'd2', grosor: 3, p: q }); } }
        const k = cam.length > 1 ? Math.min(cam.length - 1, Math.floor(av)) : 0, fin = n === 0 && fase[0] >= 1;
        if (fin && d.falla) { g.linea(...P(0, d.q), ...P(0, d.real), { color: 'd5', grosor: 2.5 }); g.circulo(...P(0, d.real), 7, { relleno: 'd5', color: 'panel', grosor: 2 }); }
        g.circulo(...P(n, cam[k]), 7, { relleno: fin ? (d.falla ? 'mal' : 'd5') : 'd2', color: 'panel', grosor: 2 });
        if (n === 2 && cam.length > 1) g.circulo(...P(n, cam[0]), 6, { relleno: 'panel', color: 'd2', grosor: 3 });
      }
      estrella(...P(n, d.q), n ? tramo(f(1), 0.6, 1) : 1);
      // La bajada: el mismo punto en el nivel siguiente
      if (n < 2 && fase[n] > 0 && fase[n] < 0.3) { const A = P(n + 1, cam[0]), B = P(n, cam[0]); g.linea(...A, ...B, { color: 'd2', raya: [5, 5], grosor: 2, alfa: 1 - fase[n] / 0.3 }); }
      if (f(0) === 1 && n === (f(2) === 1 && f(3) === 0 ? 2 : f(3) === 1 && f(4) === 0 ? 1 : 0)) g.asa(...P(n, d.q), 'q', (px, py) => [(px - x - 10) / (l - 20), (py - y - 10) / (hh - 20)].map((z) => +limitar(z).toFixed(3)), { r: 17, paso: 5, etiqueta: 'La pregunta, sobre el plano de documentos' });
    }
    // Fuerza bruta: las 90 distancias, una barra cada una
    const pf = 1 - tramo(f(1), 0, 0.25), xb = 6, wb = est ? W - 12 : 2 * l + 6, yb = est ? 330 : H - 48, hb = est ? 80 : hh - 62, y = est && f(1) === 0 ? 206 : H - 18;
    if (pf > 0) {
      const c = Math.min(1, f(0) / 0.9) * N, max = Math.max(...d.D), paso = wb / N;
      d.D.forEach((z, i) => i < c && g.caja(xb + i * paso, yb - hb * (z / max), paso - 1.2, hb * (z / max), { relleno: f(0) >= 0.95 && i === d.real ? 'd5' : 'd4', alfaRelleno: f(0) >= 0.95 && i !== d.real ? 0.45 : 0.85, radio: 1, alfa: pf }));
      g.linea(xb, yb + 1, xb + wb, yb + 1, { color: 'lineaFuerte', alfa: pf });
      if (f(0) === 1) g.nota(xb, yb - hb, wb, hb, `Una barra por documento. La menor distancia es ${num(d.D[d.real])} y la mayor, ${num(max)}, en un plano de lado 1.`);
      if (!est) g.texto('Fuerza bruta: se miden todas las distancias y gana la menor.', xb, 46, { tam: 15, peso: 600, alfa: pf }); else g.texto('Fuerza bruta: todas las distancias.', xb, 232, { tam: 14, color: 'suave', alfa: pf });
    }
    if (f(1) === 0) g.texto(`Distancias medidas: ${Math.floor(Math.min(1, f(0) / 0.9) * N)} de ${N}`, 6, y, { peso: 600, alfa: tramo(f(0), 0, 0.2) });
    else if (f(4) >= 1) {
      const x = 6 + g.ancho(`Distancias medidas: ${d.vistos} de ${N}`, { peso: 600 }) + 14, w = est ? W - x - 6 : 200;
      g.texto(`Distancias medidas: ${d.vistos} de ${N}`, 6, y, { peso: 600 }); g.caja(x, y - 6, w, 12, { relleno: 'd4', alfaRelleno: 0.16, radio: 4 }); g.caja(x, y - 6, (w * d.vistos) / N, 12, { relleno: 'd4', radio: 4 });
      if (!est) g.texto(d.falla ? 'No ha encontrado el más cercano' : 'Ha encontrado el más cercano', W - 6, y, { alin: 'right', peso: 600, color: d.falla ? 'mal' : 'd5' });
    }
  },
};
