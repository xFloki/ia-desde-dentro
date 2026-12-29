import { num, tramo, limitar, mezcla } from '../nucleo/lienzo.js';

const FICHAS = ['El', 'faro', 'avisa', 'a', 'los', 'barcos', 'de', 'noche', 'con', 'luz'], MAX = FICHAS.length;
const CARDINAL = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'], ORDINAL = ['', '', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta', 'séptima', 'octava', 'novena', 'décima', 'undécima'];
// Tamaño por token de un modelo con 32 capas y claves y valores de 128 números, según los grupos y los bytes por número.
const porToken = (grupos, bytes) => 2 * 32 * grupos * 128 * bytes;
const miles = (n) => (n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')), suma = (n) => (n * (n + 1)) / 2;
const peso = (gb) => (gb < 0.095 ? `${num(gb * 1000, 0)} MB` : `${num(gb, 1)} GB`);

export default {
  titulo: 'La caché de claves y valores',
  entradilla: 'Por qué la primera palabra tarda y las siguientes salen deprisa.',
  descripcion: 'Una escalera de casillas muestra el trabajo de generar cada token. Sin caché se recalcula todo en cada paso; con caché solo se calcula la casilla nueva.',
  controles: [{ id: 'n', tipo: 'libre', valor: 8 }, { id: 'cambio', tipo: 'libre', valor: null }, { id: 'm', tipo: 'libre', valor: 1000 }, { id: 'grupos', tipo: 'libre', valor: 8 }, { id: 'bytes', tipo: 'libre', valor: 2 }],
  reto: { texto: 'En el paso con caché, alarga la frase a diez tokens y cambia una palabra ya escrita que obligue a recalcular exactamente tres.', bien: 'Cambiar una palabra estropea lo guardado desde ella hasta el final, porque las siguientes ya la habían mirado. Lo anterior sigue valiendo. Por eso en una petición conviene poner delante lo que no cambia.', solucion: { n: 10, cambio: 7 }, paso: 3, logrado: (v) => v.n === 10 && v.cambio === 7 },
  preparar: ({ n, cambio, m, grupos, bytes }) => ({ n, cambio: cambio != null && cambio < n ? cambio : null, m, sin: suma(m), B: porToken(grupos, bytes) }),
  pasos: (v, { n, cambio, m, sin, B }) => [
    { titulo: 'Cada token mira a todos los anteriores', dur: 2.4, texto: 'Para escribir el siguiente token, la atención necesita la clave y el valor de cada token previo. La duda es si hay que volver a calcularlos.', pista: 'Arrastra la esquina de la escalera para alargar o acortar la frase.' },
    { titulo: 'Sin caché se repite el trabajo', dur: 5, texto: `Cada fila es un paso. En cada uno se recalculan las claves y valores de toda la frase, aunque las de «El» no hayan cambiado. En ${CARDINAL[n]} pasos son ${suma(n)} cálculos.`, pista: 'Arrastra la esquina y mira cómo crece el trabajo.' },
    { titulo: 'Con caché se guarda lo hecho', dur: 5, texto: cambio == null ? `Las claves y los valores de un token no dependen de los que vienen después, así que se guardan. En cada paso se calcula solo el token nuevo y lo demás se lee. Son ${n} cálculos.` : `Si después se cambia «${FICHAS[cambio]}», lo guardado deja de valer desde ahí, porque ${cambio === n - 1 ? 'es la última y nadie más la había mirado' : 'las palabras siguientes ya la habían mirado'}. ${n - cambio === 1 ? 'Se recalcula 1 token' : `Se recalculan ${n - cambio} tokens`} y ${cambio === 1 ? 'se aprovecha 1' : `se aprovechan ${cambio}`}.`, pista: 'Toca la columna de una palabra para cambiarla, o arrastra la esquina.' },
    { titulo: 'La diferencia se dispara', dur: 2.6, texto: `Para escribir ${miles(m)} tokens, sin caché son ${miles(sin)} cálculos y con caché, ${miles(m)}. Por eso se nota una espera al principio, mientras se procesa la petición entera, y luego el texto fluye.`, pista: 'Arrastra el punto por la curva.' },
    { titulo: 'El precio es la memoria', dur: 2.6, texto: `Un modelo de 32 capas como el del dibujo guarda ${miles(B / 1024)} KB por token. Con 8000 tokens son ${peso((B * 8000) / 1e9)} por conversación, y por eso se investigan tantas formas de reducirla: compartir claves, comprimir o descartar.`, pista: 'Toca los grupos o los bytes y mira cuánta memoria se ahorra.' },
  ],
  alto: (W) => (W < 560 ? 520 : 440),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, { n: N, cambio } = d, l = est ? Math.min(32, (W - 32) / MAX) : 32, x0 = est ? 3 : 8, y0 = 70, p0 = f(0), a4 = tramo(f(3), 0, 0.2), viva = 1 - a4;
    if (viva > 0) {
      const cache = f(2) > 0, s = cache ? f(2) * N : f(1) * N, filas = Math.min(N, Math.ceil(s)), nPasos = cache || f(1) > 0, pc = cache && cambio != null ? tramo(f(2), 0.93, 1) : 0;
      for (let i = 0; i < N; i++) {
        g.c.save(); g.c.translate(x0 + (i + 0.45) * l, y0 - 12); g.c.rotate(-0.75); const si = pc > 0 && i === cambio;
        if (si) g.caja(-5, -10, g.ancho(FICHAS[i], { tam: est ? 13 : 15, peso: 600 }) + 10, 20, { relleno: 'marcador', alfa: pc * viva, radio: 4 });
        g.texto(FICHAS[i], 0, 0, { tam: est ? 13 : 15, peso: 600, color: si ? 'marcadorTinta' : 'tinta', alfa: tramo(p0, i * 0.06, 0.3 + i * 0.06) * viva, girado: true }); g.c.restore();
      }
      const calcula = (x, y, q) => g.caja(x, y, l - 3, l - 3, { relleno: 'd2', radio: 3, alfa: q * viva }), lee = (x, y, q = 1) => g.caja(x, y, l - 3, l - 3, { relleno: 'd3', alfaRelleno: 0.3, color: 'd3', grosor: 1.5, radio: 3, alfa: q * viva });
      let calc = 0;
      for (let k = 0; k < N; k++) for (let j = 0; j <= k; j++) {
        const x = x0 + j * l, y = y0 + k * l, hecha = nPasos && k < filas, q = hecha ? (k === filas - 1 && s < N ? limitar((s - k) * (k + 1.5) - (cache ? 0 : j)) : 1) : 0, nueva = !cache || j === k;
        g.caja(x, y, l - 3, l - 3, { relleno: 'panel', color: 'linea', grosor: 1, radio: 3, alfa: (nPasos ? 1 : tramo(p0, 0.2 + k * 0.08, 0.45 + k * 0.08)) * viva });
        if (q <= 0) continue;
        if (nueva) { calc += q >= 1 ? 1 : 0; calcula(x, y, q); } else lee(x, mezcla(y - l, y, tramo(q, 0, 1)));   // lo guardado baja de la fila anterior
      }
      if (nPasos && s < N) g.caja(x0 - 3, y0 + (filas - 1) * l - 3, l * filas + 3, l + 3, { color: 'tinta', grosor: 2.5, radio: 4, alfa: viva });
      const yn = y0 + N * l;
      if (!nPasos) { const y = yn - l / 2 - 1; g.caja(x0 - 3, yn - l - 3, l * N + 3, l + 3, { color: 'tinta', grosor: 2.5, radio: 4, alfa: tramo(p0, 0.8, 1) }); if (!est) g.texto(`para escribir la ${ORDINAL[N + 1]}, hacen falta las ${CARDINAL[N]}`, x0 + N * l + 40, y, { tam: 15, alfa: tramo(p0, 0.8, 1) }); }
      // Fila extra: qué se salva de la caché si se cambia una palabra
      if (pc > 0) {
        for (let j = 0; j < N; j++) (j < cambio ? lee : calcula)(x0 + j * l, yn + 9, pc);
        calc += pc === 1 ? N - cambio : 0;
      }
      if (f(3) === 0 && (f(2) === 1 || (f(2) === 0 && f(1) === 1) || (f(1) === 0 && p0 === 1))) {
        const xa = x0 + N * l + 11, ya = yn - l / 2 - 1;
        g.circulo(xa, ya, 8, { relleno: 'd4', color: 'panel' }); g.asa(xa, ya, 'n', (px) => limitar(Math.round((px - 11 - x0) / l), 2, MAX), { eje: 'x', r: 12, paso: l, etiqueta: `Tokens escritos: ${N}` });
        if (cache) for (let j = 0; j < N; j++) g.zona(x0 + j * l - 1.5, 22, l, yn - 22 + (pc > 0 ? 9 + l : 0), 'cambio', (z) => (z === j ? null : j), { etiqueta: `Cambiar «${FICHAS[j]}»`, puesto: cambio === j });
      }
      const xl = est ? x0 : x0 + MAX * l + 52, yl = est ? y0 + N * l + (pc > 0 ? l + 26 : 22) : 86, wb = est ? W - 160 : W - xl - 120;
      if (nPasos) {
        const nombre = cache ? 'Con caché' : 'Sin caché', total = suma(MAX), sinC = cache ? suma(N) : calc;
        g.texto(nombre, xl, yl, { tam: 18, peso: 700, alfa: viva }); g.texto(`${calc} cálculos`, est ? xl + 110 : xl, est ? yl : yl + 32, { tam: est ? 18 : 28, peso: 600, alfa: viva });
        const y2 = est ? yl + 28 : yl + 74, x2 = est ? xl + 110 : xl + 120;
        g.caja(xl, y2 - 9, 18, 18, { relleno: 'd2', radio: 3, alfa: viva }); g.texto('se calcula', xl + 26, y2, { alfa: viva });
        if (cache) { g.caja(x2, y2 - 9, 18, 18, { relleno: 'd3', alfaRelleno: 0.3, color: 'd3', grosor: 1.5, radio: 3, alfa: viva }); g.texto('se lee de la caché', x2 + 26, y2, { alfa: viva }); }
        // Las dos cuentas a la misma escala
        const y3 = y2 + (est ? 34 : 56), barra = (t, z, y) => { g.texto(t, xl, y, { tam: 14, peso: 600, alfa: viva }); g.caja(xl + 80, y - 9, Math.max(1, (z / total) * wb), 18, { relleno: 'd2', radio: 3, alfa: viva }); g.texto(String(z), xl + 88 + (z / total) * wb, y, { tam: 14, peso: 600, alfa: viva }); };
        barra('Sin caché', sinC, y3); if (cache) barra('Con caché', calc, y3 + (est ? 26 : 32));
        if (!est && pc > 0) g.parrafo(`${N} de escribir la frase y ${N - cambio} de cambiar «${FICHAS[cambio]}».`, xl, y3 + 68, W - xl - 8, { tam: 14, color: 'suave', alfa: pc * viva });
      }
    }
    if (a4 > 0) {
      const p4 = tramo(f(4), 0, 0.2), a = a4 * (1 - p4);
      // Curvas de coste
      if (a > 0) {
        const X = est ? 14 : 60, Y = H - 60, w = W - X - (est ? 14 : 130), h = Y - 40, q = tramo(f(3), 0.2, 1), u = (d.m / 1000) * q, ps = [], px = X + u * w, py = Y - u * u * h;
        const curva = (hasta) => [...Array(51)].map((_, i) => { const t = (i / 50) * hasta; return [X + t * w, Y - t * t * h]; });
        g.linea(X, Y, X + w, Y, { color: 'lineaFuerte', alfa: a }); g.texto('Cálculos de claves y valores', X, 14, { tam: 13, color: 'suave', alfa: a });
        g.texto('0', X, Y + 16, { tam: 13, color: 'suave', alfa: a }); g.texto('1000 tokens escritos', X + w, Y + 16, { alin: 'right', tam: 13, color: 'suave', alfa: a });
        if (q === 1 && d.m < 1000) g.camino(curva(1), { color: 'd2', grosor: 2, raya: [4, 6], alfa: 0.5 * a });
        g.camino([...curva(u), [px, Y]], { cerrar: true, relleno: 'd2', alfaRelleno: 0.13, alfa: a }); g.camino(curva(u), { color: 'd2', grosor: 3, alfa: a }); g.linea(X, Y - 1, px, Y - 3, { color: 'd3', grosor: 4, alfa: a });
        const b = tramo(f(3), 0.85, 1) * a, dcha = !est && px < X + w - 60 ? px + 24 : X + w + 22, junto = est || px < X + w - 60, xt = est ? limitar(px - 22, 74, W) : dcha, al = est ? 'right' : 'left', yt = junto ? limitar(py, 42, Y - (est ? 88 : 84)) : 42;
        g.texto(miles(d.sin), xt, yt, { peso: 700, tam: 17, alfa: b, alin: al, halo: true }); g.texto('sin caché', xt, yt + 20, { tam: 14, color: 'suave', alfa: b, alin: al, halo: true });
        const xc = est ? limitar(px, 74, X + w) : dcha; g.texto(miles(d.m), xc, Y - (est ? 40 : 34), { peso: 700, tam: 17, alfa: b, alin: al, halo: est }); g.texto('con caché', xc, Y - (est ? 20 : 14), { tam: 14, color: 'suave', alfa: b, alin: al, halo: true });
        if (!est && u > 0.55) g.texto('trabajo repetido', X + u * w * 0.76, Y - u * u * h * 0.24, { alin: 'center', tam: 15, peso: 600, alfa: b });
        g.circulo(px, py, 8, { relleno: 'd2', color: 'panel', alfa: b });
        if (f(3) === 1 && f(4) === 0) g.asa(px, py, 'm', (x) => limitar(Math.round(((x - X) / w) * 100) * 10, 100, 1000), { eje: 'x', r: 13, paso: w / 20, etiqueta: `Tokens escritos: ${d.m}` });
      }
      if (p4 > 0) {
        const xs = [[1000, '1000 tokens'], [8000, '8000 tokens'], [32000, '32 000 tokens'], [128000, '128 000 tokens']], m = 17.5, xi = est ? 4 : 130, w = W - xi - 74, y1 = est ? 66 : 54, sep = est ? 66 : 54, base = porToken(8, 2);
        g.texto('Memoria de la caché para una conversación', 4, 16, { tam: 14, color: 'suave', alfa: p4 });
        xs.forEach(([n, s], i) => {
          const gb = (n * d.B) / 1e9, gb0 = (n * base) / 1e9, y = y1 + i * sep, q = tramo(f(4), 0.2 + i * 0.1, 0.6 + i * 0.1);
          g.texto(s, 4, est ? y - 22 : y, { tam: 15, peso: 600, alfa: p4 });
          if (gb < gb0) g.caja(xi, y - 11, Math.max(2, (gb0 / m) * w), 22, { color: 'd3', grosor: 1.5, raya: [4, 4], radio: 3, alfa: 0.6 * p4 });
          g.caja(xi, y - 11, Math.max(2, (gb / m) * w * q), 22, { relleno: 'd3', radio: 3, alfa: p4 }); g.texto(peso(gb), xi + (gb / m) * w * q + 10, y, { peso: 600, alfa: q });
        });
        // Dos formas reales de adelgazarla
        const yo = est ? 322 : 270, pz = tramo(f(4), 0.7, 1), fila = (id, t, ops, y) => {
          g.texto(t, 4, y + (est ? 0 : 17), { tam: 14, peso: 600, alfa: pz });
          const xo = est ? 4 : 330, wo = est ? (W - 8 - 8 * (ops.length - 1)) / ops.length : Math.min(120, (W - 350) / 3), yy = est ? y + 14 : y;
          ops.forEach(([z, s, nota], i) => {
            const x = xo + i * (wo + 8), si = v[id] === z;
            g.ficha(s, x, yy, wo, 34, { relleno: si ? 'd3' : 'panel', alfaRelleno: si ? 0.3 : 1, color: si ? 'tinta' : 'lineaFuerte', grosor: si ? 2.5 : 1.5, peso: 600, tam: 14, alfa: pz });
            if (pz === 1) g.zona(x, yy, wo, 34, id, z, { etiqueta: `${t}: ${s}`, puesto: si, nota });
          });
        };
        fila('grupos', est ? 'Grupos de claves y valores' : 'Grupos de claves y valores por capa', [[8, '8', 'Varias cabezas de atención comparten cada grupo.'], [4, '4', 'Con la mitad de grupos, la mitad de memoria.'], [1, '1', 'Todas las cabezas comparten las mismas claves. Ahorra mucho, pero el modelo suele perder calidad.']], yo);
        fila('bytes', 'Bytes por número', [[2, '2 bytes', 'Los números tal como los calcula el modelo.'], [1, '1 byte', 'Comprimidos a la mitad, con un poco menos de precisión.']], yo + (est ? 68 : 48));
      }
    }
  },
};
