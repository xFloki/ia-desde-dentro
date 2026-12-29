import { num, tramo, turno, mezcla, limitar } from '../nucleo/lienzo.js';

// Candidatas, probabilidades y reglas escritas a mano; el filtro, el reparto y la lectura del JSON se calculan.
// Cada candidata: [token, probabilidad, 1 si la permite el esquema, 1 si aun prohibida deja seguir escribiendo]
const TURNOS = [
  { regla: 'Tiene que empezar por {', c: [['Claro', 0.52, 0], ['{', 0.31, 1], ['Aquí', 0.12, 0], ['[', 0.05, 0]] },
  { regla: 'Toca la clave "nombre"', c: [['"nombre"', 0.71, 1], ['"persona"', 0.17, 0, 1], ['nombre', 0.08, 0], ['}', 0.04, 0]] },
  { regla: 'Tras una clave van dos puntos', c: [[':', 0.95, 1], ['=', 0.03, 0], [',', 0.02, 0]] },
  { regla: 'El valor es un texto', c: [['"Ana"', 0.83, 1], ['Ana', 0.11, 0], ['"Eva"', 0.04, 1], ['null', 0.02, 0, 1]] },
  { regla: 'Falta la clave "edad"', c: [[',"edad":', 0.64, 1], ['}', 0.29, 0], ['.', 0.07, 0]] },
  { regla: 'El valor es un número', c: [['"34"', 0.46, 0, 1], ['34', 0.41, 1], ['treinta', 0.1, 0], ['43', 0.03, 1]] },
  { regla: 'Están todas las claves: hay que cerrar', c: [['}', 0.77, 1], [' años', 0.2, 0], [',', 0.03, 0]] },
];
const N = TURNOS.length, mayor = (q) => q.indexOf(Math.max(...q));
/** Lo que haría el programa que recibe el texto: leerlo de verdad y compararlo con el esquema. */
const leer = (s) => {
  let o; try { o = JSON.parse(s); } catch { return { ok: false, json: false, por: 'No es un JSON: el programa no puede leerlo.' }; }
  const por = !('nombre' in o) ? 'Es un JSON, pero falta «nombre».' : typeof o.nombre !== 'string' ? 'Es un JSON, pero el nombre no es un texto.' : !('edad' in o) ? 'Es un JSON, pero falta «edad».' : typeof o.edad !== 'number' ? 'Es un JSON, pero la edad es un texto.' : '';
  return { ok: !por, json: true, por, o };
};
/** Escribe turno a turno: manda la elección del lector si vale y, si no hay, la preferida. */
const escribir = (elige, filtro) => {
  const pasos = [];
  for (let k = 0; k < N; k++) {
    const c = TURNOS[k].c, s = c.reduce((a, [, p, ok]) => a + p * ok, 0), q = c.map(([, p, ok]) => (filtro ? (ok ? p / s : 0) : p)), i = elige[k] != null && q[elige[k]] > 0 ? elige[k] : mayor(q);
    pasos.push({ k, q, i, antes: pasos.map((z) => z.s).join(''), s: c[i][0], ok: c[i][2] });
    if (!c[i][2] && !c[i][3]) break;
  }
  return pasos;
};
const LIBRE = escribir([], false); // sin ayuda se rompe en el primer token

export default {
  titulo: 'Salida estructurada',
  entradilla: 'Cómo se obliga a un modelo a escribir un JSON que tu programa pueda leer siempre.',
  descripcion: 'Antes de cada elección del modelo, un esquema tacha los tokens que romperían el formato. El modelo elige entre los que quedan y el JSON se completa token a token.',
  // elige: token escogido en cada turno (null, el preferido). mira: turno que se está viendo (null, el último).
  controles: [{ id: 'filtro', tipo: 'libre', valor: true }, { id: 'juego', tipo: 'libre', valor: { elige: [], mira: null } }],
  reto: { texto: 'Quita el filtro y, eligiendo tú los tokens, consigue un JSON que cumpla el esquema.', bien: 'Has hecho a mano el trabajo del filtro. En el primer token y en la edad, el preferido del modelo rompía el formato. En los demás acertaba solo.', solucion: { filtro: false, juego: { elige: [1, null, null, null, null, 1], mira: null } }, paso: 5, logrado: (v, d) => !v.filtro && d.fin.ok },
  preparar({ filtro, juego }) {
    const P = escribir(juego.elige, filtro), texto = P.map((p) => p.s).join('');
    return { filtro, P, texto, fin: leer(texto), mira: Math.min(P.length - 1, juego.mira ?? P.length - 1), roto: P.find((p) => !p.ok) };
  },
  pasos: (v, { filtro, P, fin, roto, texto }) => [
    { titulo: 'Pedirlo por favor no basta', dur: 2.4, texto: 'Le pedimos a un modelo los datos de una persona en JSON. Su token favorito para empezar es «Claro», de «Claro, aquí tienes…». La frase es amable, pero el programa que espera un JSON fallará. Las probabilidades de este ejemplo están escritas a mano.' },
    { titulo: 'El esquema dice qué puede venir', dur: 2.2, texto: 'El esquema exige un nombre de tipo texto y una edad de tipo número. De él se saca, para cada punto de la escritura, la lista de tokens que no rompen el formato.' },
    { titulo: filtro ? 'Se tachan los que no valen' : 'Sin filtro no se tacha nada', dur: 2.4, texto: filtro ? 'Antes de elegir, la probabilidad de los tokens prohibidos se pone a cero y el resto se reparte el 100 %. El modelo es el mismo: solo se le han quitado opciones.' : `Con el filtro quitado, el esquema está ahí pero nadie lo aplica. ${P[0].ok ? 'Has elegido tú la llave, que no era la preferida.' : `Se escribe «${P[0].s}» y el formato ya está roto en el primer token.`}`, pista: 'Toca el filtro para quitarlo y ponerlo.' },
    { titulo: 'Se repite con cada token', dur: 1 + 8 * P.length / N, texto: filtro ? 'Las reglas cambian según lo que ya hay escrito. Mira la edad: el modelo prefería "34" entre comillas, que sería un texto, y el filtro le hace escribir el número.' : !roto ? 'Sin filtro, el formato se ha salvado porque cada token elegido era de los que valían. Con las preferencias del modelo se habría roto en el primero.' : `Sin filtro, «${roto.s.trim()}» no encaja con lo que pide el esquema en ese punto. ${fin.json ? 'El JSON se puede leer, pero no trae lo que el programa espera.' : 'A partir de ahí el texto ya no tiene arreglo, y aquí se deja de escribir.'}`, pista: 'Toca un token ya escrito para volver a él y elige otro.' },
    { titulo: 'Forma garantizada, contenido no', dur: 2, texto: filtro ? 'El resultado siempre cumple el esquema, salvo que se corte por longitud. Pero que la edad sea un número no significa que sea la correcta: los datos hay que comprobarlos igual.' : `${fin.ok ? 'Esta vez cumple el esquema, pero sin el filtro nada lo garantizaba.' : 'Sin el filtro no hay garantía, y esta vez el resultado no sirve.'} Y aunque la forma fuera perfecta, los datos habría que comprobarlos igual: que haya una edad no significa que sea la correcta.` },
  ],
  alto: (W) => (W < 560 ? 520 : 316),
  dibujar(g, { W, f, d }) {
    const est = W < 560, { P, filtro } = d, n = P.length, av = f(3) * Math.max(1, n - 1), rep = f(3) >= 1, k = rep ? d.mira : f(3) > 0 ? Math.min(n - 1, 1 + Math.min(n - 2, Math.floor(av))) : 0, loc = rep ? 1 : f(3) > 0 && n > 1 ? av - (k - 1) : f(3) > 0 ? 1 : 0;
    const t = TURNOS[k], p = P[k], filt = !filtro ? 0 : f(3) > 0 ? tramo(loc, 0.15, 0.45) : tramo(f(2), 0, 0.5), elige = f(3) > 0 ? tramo(loc, 0.6, 0.85) : tramo(f(2), 0.6, 0.95), fin = f(4), juega = rep && fin === 0;
    // Lo escrito, token a token. Cada uno se toca para volver a su turno.
    const tam = est ? 12.5 : 18, m = { mono: true, tam, peso: 600 }, hB = est ? 78 : 50, hF = 32, sitios = []; let cx = 12, cy = est ? 31 : 35;
    const escritos = rep || fin > 0 ? n : k + (elige >= 1 ? 1 : 0), verP = (z) => z.s.trim();
    P.forEach((z) => { const w = Math.max(est ? 24 : 34, g.ancho(verP(z), m) + (est ? 8 : 16)); if (cx + w > W - 8) { cx = 12; cy += 35; } sitios.push([cx, cy, w]); cx += w + (est ? 3 : 5); });
    g.texto('Lo escrito hasta ahora', 4, 10, { tam: 13, color: 'suave' });
    g.caja(4, 24, W - 8, hB, { relleno: 'panel', color: fin > 0 ? (d.fin.ok ? 'd5' : 'mal') : 'lineaFuerte', grosor: 2 });
    P.slice(0, escritos).forEach((z, i) => {
      const [x, y, w] = sitios[i], aqui = juega && i === k, malo = !z.ok, pone = rep || fin > 0 || i < k;
      g.ficha(verP(z), x, y, w, hF - (est ? 2 : 3), { ...m, relleno: aqui ? 'marcador' : 'fondo', tinta: aqui ? 'marcadorTinta' : malo ? 'mal' : 'tinta', color: malo ? 'mal' : aqui ? 'marcadorTinta' : pone ? 'd5' : 'lineaFuerte', grosor: malo ? 2.5 : 1.5 });
      if (juega) g.zona(x, y, w, hF - 2, 'juego', (j) => ({ ...j, mira: i }), { etiqueta: `Token ${i + 1}: ${verP(z)}. Toca para volver a este punto`, puesto: aqui });
    });
    if (!rep && fin === 0 && elige < 1) { const s = sitios[Math.min(escritos, n - 1)] ?? [12, 35]; g.caja(s[0] + 1, s[1] + 4, 2.5, 22, { relleno: 'tinta', radio: 1, alfa: 1 - tramo(elige, 0, 0.6) }); }
    // Esquema y filtro
    const pe = tramo(f(1), 0, 0.6), y0 = est ? 124 : 96, xe = est ? 4 : W * 0.6, ye = est ? 318 : y0, we = est ? W - 8 : W * 0.4 - 4;
    if (pe > 0) {
      g.texto('Esquema', xe, ye, { tam: 13, color: 'suave', alfa: pe });
      [['nombre', 'texto'], ['edad', 'número']].forEach(([a, b], i) => {
        const y = ye + 28 + i * 34, hasta = P.slice(0, juega ? k + 1 : escritos), val = hasta.find((z) => z.k === (i ? 5 : 3)), hay = val && (i || P[1].s === '"nombre"'), bien = hay && val.ok, toca = fin === 0 && f(2) > 0 && (i ? k >= 4 && k < 6 : k >= 1 && k < 4);
        g.caja(xe, y - 14, we, 28, { relleno: 'panel', color: 'd4', grosor: toca ? 3 : 1.5, alfa: pe });
        g.texto(a, xe + 12, y, { peso: 600, alfa: pe }); g.texto(b, xe + we - (val ? 36 : 12), y, { alin: 'right', color: 'suave', alfa: pe });
        if (bien) g.camino([[xe + we - 24, y], [xe + we - 19, y + 5], [xe + we - 10, y - 6]], { color: 'bien', grosor: 3 });
        else if (val) [[-1, 1], [1, -1]].forEach(([u]) => g.linea(xe + we - 22, y - 5 * u, xe + we - 12, y + 5 * u, { color: 'mal', grosor: 3 }));
      });
      const yf = ye + 86, pf = Math.max(0, Math.min(1, tramo(f(1), 0.5, 1)));
      g.caja(xe, yf, we, 36, { relleno: filtro ? 'd4' : 'panel', alfaRelleno: filtro ? 0.12 : 1, color: filtro ? 'd4' : 'lineaFuerte', grosor: 2, raya: filtro ? [] : [5, 5], alfa: pf });
      g.texto(filtro ? 'Filtro puesto' : 'Filtro quitado', xe + 12, yf + 18, { tam: 14, peso: 600, alfa: pf });
      g.caja(xe + we - 46, yf + 9, 34, 18, { relleno: filtro ? 'd4' : 'fondo', color: filtro ? 'd4' : 'lineaFuerte', radio: 9, alfa: pf }); g.circulo(xe + we - (filtro ? 21 : 37), yf + 18, 6, { relleno: filtro ? 'fondo' : 'lineaFuerte', alfa: pf });
      if (f(2) === 1) g.zona(xe, yf, we, 36, 'filtro', (x) => !x, { etiqueta: `Filtro ${filtro ? 'puesto. Toca para quitarlo' : 'quitado. Toca para ponerlo'}`, puesto: filtro });
      if (fin === 0) g.parrafo(t.regla, xe, yf + 58, we, { tam: 15, peso: 600, alfa: pe });
    }
    // Candidatas: con el filtro puesto, las prohibidas se quedan sin barra y se tachan
    const wB = est ? W - 8 : W * 0.55 - 10, wN = est ? 92 : 112, a0 = 1 - tramo(fin, 0, 0.3), dy = est ? 40 : 46, hC = est ? 32 : 36;
    if (a0 > 0) {
      g.texto(juega && n > 1 ? `Token ${k + 1}: lo que propone el modelo` : 'Tokens que propone el modelo', 4, y0, { tam: 13, color: 'suave', alfa: a0 });
      t.c.forEach(([s, pr, ok], i) => {
        const y = y0 + (est ? 30 : 36) + i * dy, a = (f(3) === 0 ? turno(f(0), i, 4) : 1) * a0, q = filtro ? mezcla(pr, p.q[i], filt) : pr, x0 = 4, gana = i === p.i ? elige : 0, vale = p.q[i] > 0, ap = ok || !filtro ? 1 : 1 - 0.5 * filt, malo = !ok && (filtro ? filt > 0 : gana > 0);
        const L = (wB - wN - 62) * q;
        g.caja(x0 + wN + 10, y - 9, L, 18, { relleno: 'd2', radio: 3, alfa: a * ap });
        g.texto(`${num(100 * q, 0)} %`, x0 + wN + 18 + L, y, { tam: 14, peso: 600, alfa: a * ap });
        g.ficha(s.trim(), x0, y - hC / 2, wN, hC, { mono: true, tam: 14, peso: 600, alfa: a * ap, relleno: gana > 0.5 ? 'marcador' : 'panel', tinta: gana > 0.5 ? 'marcadorTinta' : 'tinta', color: malo ? 'mal' : 'lineaFuerte', grosor: malo && gana > 0 ? 3 : 1.5 });
        if (!ok && filtro && filt > 0) g.linea(x0 + 4, y, x0 + 4 + (wN - 8) * filt, y, { color: 'mal', grosor: 2.5, alfa: a0 });
        // El token elegido sube a su sitio
        if (gana > 0 && gana < 1) { const [sx, sy, sw] = sitios[k]; g.ficha(s.trim(), mezcla(x0, sx, gana), mezcla(y - hC / 2, sy, gana), mezcla(wN, sw, gana), 29, { ...m, relleno: 'marcador', tinta: 'marcadorTinta', color: 'marcadorTinta' }); }
        if (!juega) return;
        if (vale) g.zona(x0, y - hC / 2, wN, hC, 'juego', ({ elige: e }) => ({ elige: [...Array.from({ length: k }, (_, j) => e[j] ?? null), i], mira: limitar(k + (ok || t.c[i][3] ? 1 : 0), 0, N - 1) }), { etiqueta: `Elegir ${s.trim()}, con un ${num(100 * p.q[i], 0)} %`, puesto: i === p.i });
        else g.nota(x0, y - hC / 2, wN, hC, `Prohibido aquí. ${t.regla}. El modelo le daba un ${num(100 * pr, 0)} %.`);
      });
    }
    if (fin > 0) {
      const a = tramo(fin, 0.3, 0.8), ok = d.fin.ok, col = ok ? 'bien' : 'mal', y = y0 + 6;
      g.texto('Lo que hace tu programa', 4, y0, { tam: 13, color: 'suave', alfa: a });
      const filas = ok ? [['nombre', `"${d.fin.o.nombre}"`], ['edad', String(d.fin.o.edad)]] : [];
      g.caja(4, y + 12, wB, ok ? 104 : 74, { relleno: 'panel', color: col, grosor: 2.5, alfa: a });
      g.texto(filtro ? 'Formato: siempre válido' : ok ? 'Formato: válido, esta vez' : d.fin.json ? 'Formato: no cumple' : 'Formato: roto', 18, y + 34, { tam: 17, peso: 700, color: col, alfa: a });
      if (ok) filas.forEach(([c, x], i) => { g.texto(c, 18, y + 64 + i * 26, { color: 'suave', alfa: a }); g.texto(x, 92, y + 64 + i * 26, { mono: true, peso: 600, tam: 16, alfa: a }); });
      else g.parrafo(d.fin.por, 18, y + 58, wB - 28, { tam: est ? 13 : 14.5, alfa: a, interlinea: 18 });
      if (ok) g.parrafo(`¿Tiene ${d.fin.o.nombre} ${d.fin.o.edad} años? El filtro no lo sabe.`, 4, y + 138, wB, { tam: 15.5, peso: 600, alfa: a, interlinea: 21 });
      else g.parrafo(filtro || d.texto === LIBRE[0].s ? '' : `Lo que habría escrito el modelo sin ayuda: «${LIBRE[0].s}».`, 4, y + 110, wB, { tam: 14.5, color: 'suave', alfa: a, interlinea: 20 });
    }
  },
};
