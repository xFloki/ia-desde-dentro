import { num, tramo, turno, softmax, azar, limitar, mezcla } from '../nucleo/lienzo.js';

// Puntuaciones inventadas para una frase concreta; el muestreo sí es el de un modelo de verdad.
const CONTEXTO = 'El perro persigue al';
const TABLA = {
  al: [['gato', 3.2], ['cartero', 2.5], ['ladrón', 1.7], ['conejo', 1.5], ['coche', 1.0], ['viento', -0.2], ['queso', -1.2]],
  '*': [['por', 2.4], ['hasta', 1.8], ['sin', 1.2], ['y', 0.9]],
  por: [['la', 3.0], ['el', 2.4]], hasta: [['la', 2.6], ['el', 2.5]], sin: [['parar', 3.0], ['suerte', 1.6]], y: [['ladra', 2.4], ['corre', 2.2]],
  la: [['calle', 2.4], ['casa', 2.2], ['luna', -0.4]], el: [['jardín', 2.4], ['parque', 2.3], ['infinito', -0.4]],
};
const FIN = ['parar', 'suerte', 'ladra', 'corre', 'casa', 'calle', 'luna', 'jardín', 'parque', 'infinito'], MIN = -1.5, MAX = 3.3;
/** Softmax con temperatura y corte top-p. `orden` va de la más probable a la menos; `ini` es dónde empieza cada trozo. */
const repartir = (cands, T, P) => {
  const p = softmax(cands.map((c) => c[1]), T), orden = p.map((_, i) => i).sort((a, b) => p[b] - p[a] || a - b), queda = [], ini = [], iniQ = [];
  let suma = 0, total = 0, sq = 0;
  for (const i of orden) { ini[i] = suma; queda[i] = suma < P - 1e-9; suma += p[i]; if (queda[i]) total += p[i]; }
  const q = p.map((x, i) => (queda[i] ? x / total : 0));
  for (const i of orden) { iniQ[i] = sq; sq += q[i]; }
  return { p, orden, queda, q, ini, iniQ };
};
const elegir = ({ q, orden }, r) => { let s = 0, u = 0; for (const i of orden) { if (!q[i]) continue; s += q[i]; u = i; if (r < s) return i; } return u; };

export default {
  titulo: 'Generación de texto',
  entradilla: 'Un modelo de lenguaje escribe eligiendo un token cada vez, con un sorteo trucado.',
  descripcion: 'Un modelo puntúa siete continuaciones para una frase. Las puntuaciones pasan a probabilidades según la temperatura, se descarta la cola, un sorteo elige una palabra y el proceso se repite.',
  controles: [
    { id: 'T', etiqueta: 'Temperatura', tipo: 'rango', min: 0.2, max: 2, paso: 0.1, valor: 1, formato: (x) => num(x, 1) },
    { id: 'P', etiqueta: 'Top-p', tipo: 'rango', min: 0.3, max: 1, paso: 0.01, valor: 0.9, formato: (x) => num(x) },
    { id: 'semilla', etiqueta: 'Sorteo', tipo: 'opciones', valor: '3', opciones: ['1', '2', '3', '4', '5'].map((x) => [x, `número ${x}`]) },
    { id: 'z', tipo: 'libre', valor: null }, { id: 'bolas', tipo: 'libre', valor: null }, { id: 'ver', tipo: 'libre', valor: null },
  ],
  reto: { texto: 'Sin tocar las puntuaciones, haz que «viento» tenga más de un 5 % y que «queso» no pueda salir nunca.', bien: 'La temperatura alta acerca las probabilidades y da una oportunidad a las raras, pero a todas. Top-p corta justo después de «viento» y deja fuera la última. Por eso se ajustan juntas.', solucion: { T: 2, P: 0.95, z: null }, paso: 3, logrado: (v, d) => !v.z && d.q[5] > 0.05 && d.q[6] === 0 },
  preparar({ T, P, semilla, z, bolas }) {
    const r = azar(+semilla * 7919), c = TABLA.al.map(([w, s], i) => [w, z?.[i] ?? s]), mano = bolas?.s === semilla ? bolas.b : [], rondas = [];
    for (let clave = '*', cs = c; ;) {
      const a = repartir(cs, T, P), azarosa = r(), bola = mano[rondas.length] ?? azarosa, i = elegir(a, bola), w = cs[i][0];
      rondas.push({ ...a, c: cs, bola, i, puesta: mano[rondas.length] != null });
      if (FIN.includes(w)) break;
      if (rondas.length > 1) clave = w;
      cs = TABLA[clave];
    }
    const r2 = azar(99), cien = c.map(() => 0);
    for (let k = 0; k < 100; k++) cien[elegir(rondas[0], r2())]++;
    return { ...rondas[0], rondas, frase: rondas.map((x) => x.c[x.i][0]), cien, fav: rondas[0].orden[0], base: softmax(c.map((x) => x[1])) };
  },
  pasos: (v, d) => [
    { titulo: 'El modelo puntúa todos los tokens', dur: 2.2, texto: 'Para cada token de su vocabulario saca una puntuación que dice cuánto encaja a continuación. Aquí se ven siete palabras; un modelo real puntúa decenas de miles de tokens.', pista: 'Arrastra el final de una barra para cambiar su puntuación.' },
    { titulo: `Temperatura ${num(v.T, 1)}: de puntos a probabilidades`, dur: 2.6, texto: `Las puntuaciones se dividen entre la temperatura y se pasan por softmax. ${d.c.filter((x) => x[1] === d.c[d.fav][1]).length > 1 ? 'Aquí hay empate en cabeza, y eso no lo rompe ninguna temperatura.' : v.T < 0.7 ? 'Con una temperatura baja la favorita gana terreno y el texto sale previsible.' : v.T > 1.3 ? 'Con una temperatura alta las opciones raras ganan terreno: más variedad y más disparates.' : 'Bájala y la favorita arrasará; súbela y las raras tendrán su oportunidad.'}` },
    { titulo: `Top-p ${num(v.P)}: fuera la cola`, dur: 2.4, texto: `Se conservan las palabras más probables hasta sumar el ${num(100 * v.P, 0)} %. ${d.queda.includes(false) ? (d.queda.filter(Boolean).length === 1 ? 'Solo queda una, así que no hay nada que sortear.' : `Quedan ${d.queda.filter(Boolean).length} y las demás no pueden salir. Lo que tenían se reparte entre las que quedan.`) : 'Con este valor no se descarta ninguna.'}`, pista: 'Arrastra la línea de corte por la barra.' },
    { titulo: 'Se sortea una', dur: 3.2, texto: `Cada palabra ocupa un trozo de la barra según su probabilidad y se tira un número al azar entre 0 y 1. ${d.puesta ? 'Tú has puesto' : 'Ha salido'} ${num(d.bola)}, que cae en «${d.c[d.i][0]}».`, pista: 'Arrastra el número por la barra, o toca la palabra que quieras que salga.' },
    { titulo: 'Se añade a la frase y vuelta a empezar', dur: 6, texto: `La palabra elegida pasa a formar parte del texto y el modelo vuelve a puntuar con la frase más larga. Así sale «${CONTEXTO} ${d.frase.join(' ')}». Nunca escribe la frase de golpe: sale un token cada vez.`, pista: 'Toca una palabra verde para volver a su sorteo, y elige otra candidata.' },
    { titulo: 'Cien sorteos con el mismo texto', dur: 3, texto: `Si se repite el sorteo cien veces, «${d.c[d.fav][0]}» sale ${d.cien[d.fav]}. ${d.cien.filter(Boolean).length > 1 ? 'Por eso la misma pregunta puede dar respuestas distintas. Cambia la temperatura y mira cómo cambia el reparto.' : 'Con estos ajustes ha salido siempre la misma. Sube la temperatura o top-p y podrán salir otras.'}` },
  ],
  alto: (W) => (W < 560 ? 440 : 400),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, y0 = est ? 116 : 96, dy = 31, bx = 84, bw = W - 84 - (est ? 58 : 70), L = d.rondas.length;
    // Qué sorteo se está viendo: el primero, salvo mientras la frase crece.
    const cien = f(5) > 0, quieta5 = f(4) === 1 && !cien, crece = f(4) > 0 && f(4) < 1, t = f(4) * (L - 1), ronda = Math.ceil(t), u = crece ? t - ronda + 1 : 1;
    const n = cien ? 0 : quieta5 ? Math.min(v.ver ?? L - 1, L - 1) : ronda, nuevas = f(4) > 0 ? ronda + (u >= 0.7 ? 1 : 0) : 0, R = d.rondas[n], z = tramo(u, 0, 0.3);
    // Frase que crece
    const tam = est ? 17 : 21;
    let x = 4, y = 22;
    [...CONTEXTO.split(' '), ...d.frase.slice(0, nuevas)].forEach((p, k) => {
      const w = g.ancho(p, { tam, peso: 600 }), nueva = k >= 4, vista = quieta5 && k - 4 === n;
      if (x + w > W - 24) { x = 4; y += tam * 1.75; }
      if (nueva) g.caja(x - 4, y - tam * 0.8, w + 8, tam * 1.6, { relleno: vista ? 'marcador' : 'd5', alfaRelleno: vista ? 1 : 0.18, radio: 4 });
      g.texto(p, x, y, { tam, peso: 600, color: vista ? 'marcadorTinta' : 'tinta' });
      if (nueva && quieta5) g.zona(Math.max(0, x - 7), y - 17, w + 14, 34, 'ver', k - 4, { etiqueta: `Ver el sorteo de «${p}»`, puesto: vista });
      x += w + (nueva ? 12 : 7);
    });
    if (f(4) < 1) g.caja(x, y - tam * 0.6, 2.5, tam * 1.2, { relleno: 'tinta', radio: 1 });

    const p1 = tramo(f(1), 0.1, 0.9), p2 = tramo(f(2), 0.1, 0.5), p3 = tramo(f(2), 0.5, 1), raya = p1 === 1 && f(2) === 0 && v.T !== 1;
    g.texto(cien ? 'Veces que sale en 100 sorteos' : n > 0 ? `Probabilidad detrás de «${d.frase[n - 1]}»` : raya ? `Probabilidad${est ? ' (raya: temperatura 1)' : ' (la raya marca la que tendría con temperatura 1)'}` : p1 > 0.5 ? 'Probabilidad' : 'Puntuación', bx, y0 - 24, { tam: 13, color: 'suave' });
    const fijar = (i) => { const b = v.bolas?.s === v.semilla ? [...v.bolas.b] : []; for (let k = 0; k < n; k++) b[k] ??= null; b.length = Math.max(b.length, n); b[n] = i; return { s: v.semilla, b: b.slice(0, n + 1) }; };
    const tocar = !cien && (f(3) === 1 && f(4) === 0 || quieta5), tirada = f(3) >= 0.95 && u >= 0.55;
    R.c.forEach(([w, s], i) => {
      const yy = y0 + i * dy, a = turno(f(0), i, R.c.length) * z, fuera = !R.queda[i], prob = R.p[i] + (R.q[i] - R.p[i]) * p3;
      const alfa = a * (fuera ? 1 - 0.65 * p2 : 1), elegida = i === R.i && tirada && !cien;
      const lp = ((s + 1.6) / 4.9) * bw, lq = prob ? Math.max(2, prob * bw) : 0, largo = (lp + (lq - lp) * p1) * a;
      if (elegida) g.caja(0, yy - 13, bx - 6, 26, { relleno: 'marcador', radio: 4 });
      g.texto(w, bx - 12, yy, { alin: 'right', tam: 15, peso: elegida ? 700 : 500, alfa, color: elegida ? 'marcadorTinta' : 'tinta' });
      if (!cien) {
        g.caja(bx, yy - 9, largo, 18, { relleno: p1 > 0.5 ? 'd5' : 'd2', radio: 3, alfa });
        const hueco = f(0) === 1 && f(1) === 0 ? 20 : raya ? Math.max(8, d.base[i] * bw - largo + 8) : 8;
        g.texto(p1 > 0.5 ? `${num(100 * prob, prob > 0.0995 || prob === 0 ? 0 : 1)} %` : num(s, 1), bx + largo + hueco, yy, { tam: 14, peso: 600, alfa });
        if (raya) g.linea(bx + d.base[i] * bw, yy - 12, bx + d.base[i] * bw, yy + 12, { color: 'tinta', grosor: 2 });
        if (fuera && p2 > 0) g.linea(4, yy, 4 + (bx - 12) * p2, yy, { color: 'd4', grosor: 2, alfa: z });
        if (f(0) === 1 && f(1) === 0) g.circulo(bx + largo, yy, 6, { relleno: 'd2' });
        if (f(0) === 1 && f(1) === 0) g.asa(bx + largo, yy, 'z', (px) => R.c.map((c, k) => (k === i ? +limitar(((px - bx) / bw) * 4.9 - 1.6, MIN, MAX).toFixed(1) : c[1])), { eje: 'x', r: 9, paso: bw / 49, etiqueta: `Puntuación de «${w}»: ${num(s, 1)}` });
        if (tocar && !fuera) g.zona(0, yy - 15, W, 30, 'bolas', fijar(+(R.iniQ[i] + R.q[i] / 2).toFixed(4)), { etiqueta: `Que salga «${w}»`, puesto: i === R.i });
        else if (tocar) g.nota(0, yy - 15, W, 30, `«${w}» tenía un ${num(100 * R.p[i], 1)} %, pero top-p la ha dejado fuera del sorteo.`);
      } else {
        const sep = Math.min(9, bw / Math.max(...d.cien) / 1.02), vistos = Math.floor(d.cien[i] * tramo(f(5), 0.05, 0.9) + 1e-6);
        if (sep < 5) g.caja(bx, yy - 9, 5 + vistos * sep, 18, { relleno: 'd5', radio: 3 });
        else for (let k = 0; k < vistos; k++) g.circulo(bx + 5 + k * sep, yy, Math.min(4, sep * 0.44), { relleno: 'd5' });
        g.texto(String(vistos), bx + 12 + vistos * sep, yy, { tam: 14, peso: 600 });
        if (f(5) === 1) g.nota(0, yy - 15, W, 30, `«${w}» tiene un ${num(100 * R.q[i], 1)} % de probabilidad y ha salido ${d.cien[i]} de 100. El azar no reparte exacto.`);
      }
    });
    // Barra con las probabilidades una detrás de otra: aquí se corta y aquí se sortea.
    const pb = p1 * (1 - tramo(f(5), 0, 0.2)) * z, yb = H - 50, ab = W - 8, ps = tramo(f(3), 0, 0.25);
    if (pb > 0) {
      g.texto(ps > 0.5 ? 'El sorteo: cada palabra ocupa lo que vale' : 'Las mismas probabilidades, una detrás de otra', 4, yb - 20, { tam: 13, color: 'suave', alfa: pb });
      R.orden.forEach((i) => {
        const xa = 4 + mezcla(R.ini[i], R.iniQ[i], ps) * ab, w = mezcla(R.p[i], R.q[i], ps) * ab - 2, gana = i === R.i && tirada, a = pb * (R.queda[i] ? 1 : (1 - 0.6 * p2) * (1 - ps));
        g.caja(xa, yb, w, 26, { relleno: gana ? 'marcador' : R.queda[i] || p2 < 0.5 ? 'd5' : 'lineaFuerte', alfaRelleno: gana ? 1 : 0.22, radio: 3, alfa: a });
        if (g.ancho(R.c[i][0], { tam: 13, peso: 600 }) < w - 6) g.texto(R.c[i][0], xa + w / 2, yb + 13, { alin: 'center', tam: 13, peso: 600, alfa: a, color: gana ? 'marcadorTinta' : 'tinta' });
      });
      const pc = p2 * (1 - ps);
      if (pc > 0) {
        const xc = 4 + v.P * ab; g.linea(xc, yb - 10, xc, yb + 34, { color: 'd4', grosor: 3, alfa: pc });
        g.texto(`corte en ${num(v.P)}`, limitar(xc, 44, W - 42), yb + 43, { alin: 'center', tam: 13, peso: 650, alfa: pc });
        if (f(2) === 1 && f(3) === 0) g.asa(xc, yb + 13, 'P', (px) => +limitar((px - 4) / ab, 0.3, 1).toFixed(2), { eje: 'x', r: 13, etiqueta: `Corte de top-p: ${num(v.P)}` });
      }
      // La aguja recorre la barra y se frena en el número sorteado.
      const p = tramo(f(3), 0.3, 0.95), a = 1 - Math.abs(1 - ((p * (2 + R.bola)) % 2)), xg = 4 + (p >= 1 ? R.bola : a) * ab;
      if (f(3) > 0.3 && u >= 0.5) {
        g.linea(xg, yb - 8, xg, yb + 32, { color: 'd4', grosor: 3, alfa: pb }); g.texto(num(p >= 1 ? R.bola : a), limitar(xg, 18, W - 18), yb + 43, { alin: 'center', tam: 13, peso: 650, alfa: pb });
        if (tocar) g.asa(xg, yb + 13, 'bolas', (px) => fijar(+limitar((px - 4) / ab, 0, 0.999).toFixed(3)), { eje: 'x', r: 13, etiqueta: `Número del sorteo: ${num(R.bola)}` });
      }
    }
  },
};
