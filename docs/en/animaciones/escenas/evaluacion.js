import { num, tramo, turno, mezcla, limitar, azar } from '../nucleo/lienzo.js';

// Dos modelos simulados con acierto real del 72 % y del 78 %. El remuestreo (bootstrap) se hace de verdad.
const REAL = [0.72, 0.78], MUESTRAS = 1500, TAM = [30, 50, 100, 200, 400, 1000];
// Cada acierto depende a medias de lo difícil que sea la pregunta (igual para los dos) y de la suerte.
const CORTE = REAL.map((p) => 1 - Math.sqrt(0.48 * (1 - p))), guardado = {};
const datos = (n, cambios) => {
  const tocado = n === 30 && cambios?.length, r = azar(n === 30 ? 6 : 41), A = [], B = [];
  if (!tocado && guardado[n]) return guardado[n];
  for (let i = 0; i < n; i++) { const dif = r(); A.push(+(0.6 * dif + 0.4 * r() < CORTE[0])); B.push(+(0.6 * dif + 0.4 * r() < CORTE[1])); }
  if (tocado) cambios.forEach((c) => { const R = c < 30 ? A : B; R[c % 30] = 1 - R[c % 30]; });
  const q = azar(3), difs = [], sorteos = [];
  for (let k = 0; k < MUESTRAS; k++) { let s = 0; const v = k < 24 ? Array(n).fill(0) : null; for (let i = 0; i < n; i++) { const j = Math.floor(q() * n); s += B[j] - A[j]; if (v) v[j]++; } if (v) sorteos.push(v); difs.push(s / n); }
  const o = [...difs].sort((a, b) => a - b), m = (x) => x.reduce((a, b) => a + b, 0) / n;
  const d = { n, A, B, a: m(A), b: m(B), difs, sorteos, tocado: tocado ? cambios.length : 0, min: o[0], max: o.at(-1), lo: o[Math.floor(0.025 * MUESTRAS)], hi: o[Math.floor(0.975 * MUESTRAS)], soloA: A.filter((x, i) => x > B[i]).length, soloB: B.filter((x, i) => x > A[i]).length };
  return tocado ? d : (guardado[n] = d);
};
const pc = (x, d = 0) => `${num(100 * x, d)}`, cambia = (c) => (l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]);

export default {
  titulo: 'Evaluar con intervalos',
  entradilla: 'Por qué una nota más alta no siempre significa que un modelo sea mejor.',
  descripcion: 'Dos modelos responden al mismo examen. Se repite el examen con preguntas sorteadas y la diferencia de notas forma un histograma que dice si la ventaja es real.',
  // cambios: respuestas del examen de 30 a las que se ha dado la vuelta (0 a 29, modelo A; 30 a 59, modelo B)
  controles: [{ id: 'n', etiqueta: 'Preguntas del examen', tipo: 'opciones', valor: '30', opciones: TAM.map((x) => [String(x), String(x)]) }, { id: 'cambios', tipo: 'libre', valor: [] }],
  reto: { texto: 'Con 30 preguntas, haz que B saque al menos 13 puntos más que A y que, aun así, el intervalo siga llegando al cero.', bien: 'Cuando cada modelo acierta preguntas que el otro falla, el resultado depende mucho de cuáles toquen. Más desacuerdo, más ancho el intervalo con la misma ventaja.', solucion: { n: '30', cambios: [37, 38, 39, 30, 31] }, paso: 4, logrado: (v, d) => d.n === 30 && d.b - d.a > 0.13 && d.lo <= 1e-9 },
  preparar: ({ n, cambios }) => ({ ...datos(+n, cambios), otros: TAM.map((x) => (x === +n ? datos(x, cambios) : datos(x))) }),
  pasos: (v, d) => {
    const g = d.b - d.a, pista = d.n === 30 ? 'Toca una respuesta para cambiar un acierto por un fallo, o al revés.' : 'Vuelve al examen de 30 si quieres cambiar respuestas.';
    return [
      { titulo: 'Los dos hacen el mismo examen', dur: 2.6, texto: `Cada cuadrado es una pregunta: relleno si acierta, vacío si falla. ${d.n > 200 ? 'Solo se dibujan las 200 primeras. ' : ''}El modelo A acierta el ${pc(d.a)} % y el B, el ${pc(d.b)} %.`, pista },
      { titulo: '¿Y si las preguntas hubieran sido otras?', dur: 2.4, texto: `B ${g > 1e-9 ? `saca ${pc(g, 1)} puntos más` : g < -1e-9 ? `saca ${pc(-g, 1)} puntos menos` : 'no saca más nota'}. Pero el examen es solo una muestra de todo lo que se podría preguntar, y con otras preguntas la diferencia habría cambiado.`, pista },
      { titulo: 'Se simulan muchos exámenes', dur: 6, texto: `Se sortean ${d.n} preguntas de las que ya tenemos, con repetición, y se vuelve a calcular la diferencia. Se hace ${MUESTRAS} veces. Este truco se llama bootstrap.` },
      { titulo: 'El intervalo dice cuánto te puedes fiar', dur: 2.4, texto: `El 95 % central de las diferencias va de ${pc(d.lo, 1)} a ${pc(d.hi, 1)} puntos. ${d.lo > 1e-9 ? 'No incluye el cero, así que la ventaja de B es creíble.' : d.hi < -1e-9 ? 'No incluye el cero y queda a la izquierda: con estas respuestas, el mejor es A.' : 'Incluye el cero: con este examen no se puede asegurar que B sea mejor.'}`, pista },
      { titulo: 'Más preguntas, menos dudas', dur: 2.4, texto: `${d.n < 1000 ? 'Prueba con un examen más largo: el intervalo se estrecha.' : 'Con mil preguntas el intervalo se ha estrechado mucho.'} Para reducirlo a la mitad hacen falta cuatro veces más preguntas. Los modelos son simulados: sabemos que B acierta seis puntos más de media${d.tocado ? ', salvo en lo que tú has cambiado' : ''}.`, pista: 'Arrastra el punto o toca una fila para cambiar el tamaño del examen.' },
    ];
  },
  alto: (W) => (W < 560 ? 520 : 424),
  dibujar(g, { W, H, f, d }) {
    const BIN = d.n === 30 ? 1 / 30 : d.n < 400 ? 0.02 : 0.01, est = W < 560, chico = d.n === 30, m = Math.min(200, d.n), yTop = est ? 252 : 142, xi = est ? (chico ? 20 : 4) : 92, junta = est ? 1 : tramo(f(1), 0, 0.4), ver = tramo(f(0), 0.85, 1);
    // Las respuestas. Con 30, A y B van enfrentadas y se ve en qué preguntas no coinciden.
    // Dos repartos: grande mientras solo hay respuestas y compacto cuando llega la gráfica.
    const plano = (cols, lh, hueco, sep) => { const lw = (W - xi - (est ? 4 : 64)) / cols, y0 = est ? 26 : 4, alto = Math.ceil(m / cols) * lh; return (R, i) => { const h = Math.floor(i / cols); return [xi + (i % cols) * lw, chico ? y0 + h * (2 * lh + hueco + sep) + R * (lh + hueco) : y0 + R * (alto + sep) + h * lh, lw, lh, hueco]; }; };
    const uno = chico ? plano(10, 46, 12, 22) : plano(25, 20, 0, 22), dos = est ? (chico ? plano(10, 25, 4, 9) : plano(25, (W - 8) / 25, 0, 8)) : chico ? plano(30, 32, 16, 0) : plano(50, 12.4, 0, 12);
    const sitio = (R, i) => { const b = dos(R, i); if (junta === 1) return b; const a = uno(R, i); return a.map((x, j) => mezcla(x, b[j], junta)); };
    [[d.A, 'A', d.a, 'd1'], [d.B, 'B', d.b, 'd2']].forEach(([X, s, nota, color], R) => {
      const z = sitio(R, 0), y = z[1] + (chico ? z[3] / 2 : 9);
      if (est) { g.texto(`Modelo ${s}: ${pc(nota)} %`, R ? W - 4 : 4, 10, { alin: R ? 'right' : 'left', peso: 700, tam: 15, color }); if (chico) for (let h = 0; h < 3; h++) g.texto(s, 5, sitio(R, h * 10)[1] + 12.5, { tam: 13, peso: 600, color: 'suave' }); }
      else { g.texto(`Modelo ${s}`, 4, y, { peso: 600, tam: 15 }); g.texto(`${pc(nota)} %`, W - 4, y, { alin: 'right', peso: 700, tam: 17, alfa: ver }); }
      for (let i = 0; i < Math.floor(m * tramo(f(0), 0, 0.85) + 1e-6); i++) {
        const [x, yy, lw, lh] = sitio(R, i);
        g.caja(x, yy, lw - 2, lh - 2, { relleno: X[i] ? color : 'panel', color, grosor: chico ? 1.5 : 1, radio: chico ? 4 : 2 });
        if (chico && f(0) === 1 && (f(2) === 0 || f(2) === 1)) g.zona(x, yy, lw - 1, lh - 1, 'cambios', cambia(R * 30 + i), { etiqueta: `Modelo ${s}, pregunta ${i + 1}: ${X[i] ? 'acierta' : 'falla'}. Toca para cambiarlo`, puesto: !!X[i] });
      }
    });
    if (chico && ver > 0) for (let i = 0; i < 30; i++) if (d.A[i] !== d.B[i]) { const [x, y, lw, lh, hueco] = sitio(0, i); g.caja(x + lw / 2 - 5, y + lh - 1, 8, hueco, { relleno: d.B[i] ? 'd2' : 'd1', radio: 1, alfa: ver }); }
    // En cada examen simulado unas preguntas salen varias veces y otras ninguna
    if (chico && f(2) > 0 && f(2) < 1) { const s = d.sorteos[Math.min(23, Math.floor(f(2) * 24))]; for (let i = 0; i < 30; i++) for (const R of [0, 1]) { const [x, y, lw, lh] = sitio(R, i); if (s[i]) g.circulo(x + lw / 2 - 1, y + lh / 2 - 1, Math.min(lh / 2 - 2, 3 + 2.4 * s[i]), { relleno: 'marcador', color: 'marcadorTinta', grosor: 1.5 }); } }
    const yc = est ? yTop - 20 : mezcla(H - 14, yTop - 16, junta);
    g.texto(est ? `Solo acierta A: ${d.soloA}` : `Preguntas que solo acierta A: ${d.soloA}`, est ? 4 : xi, yc, { tam: 13.5, peso: 600, color: 'd1', alfa: ver }); g.texto(est ? `Solo acierta B: ${d.soloB}` : `Preguntas que solo acierta B: ${d.soloB}`, est ? W - 4 : xi + 250, yc, { alin: est ? 'right' : 'left', tam: 13.5, peso: 600, color: 'd2', alfa: ver });
    if (ver === 1) g.nota(est ? 2 : xi - 4, yc - 12, est ? W - 4 : 480, 24, 'Solo estas preguntas mueven la diferencia. En las demás los dos aciertan o los dos fallan.');
    // Eje de diferencias
    const p1 = tramo(f(1), 0, 0.5), p5 = tramo(f(4), 0, 0.35), yb = H - 46, lo = Math.min(-0.24, d.min - 0.03), hi = Math.max(0.4, d.max + 0.03), X = (z) => 6 + ((z - lo) / (hi - lo)) * (W - 12), hMax = yb - yTop - 22;
    if (p1 <= 0) return;
    g.linea(6, yb, W - 6, yb, { color: 'lineaFuerte', alfa: p1 });
    const cada = hi - lo < 0.75 ? 10 : hi - lo < 1.4 ? 20 : 40;
    for (let z = Math.ceil((100 * lo + 3) / cada) * cada; z <= 100 * hi - 3; z += cada) g.texto(`${z > 0 ? '+' : ''}${num(z, 0)}`, X(z / 100), yb + 16, { alin: 'center', tam: 13, color: 'suave', alfa: p1 });
    g.texto(est ? 'Diferencia B − A, en puntos' : 'Diferencia de nota (B menos A), en puntos', W / 2, yb + 34, { alin: 'center', tam: 13, color: 'suave', alfa: p1 });
    // Fondo: a qué lado gana cada uno
    g.caja(6, yb - hMax, X(0) - 6, hMax, { relleno: 'd1', alfaRelleno: 0.07, radio: 0, alfa: p1 }); g.caja(X(0), yb - hMax, W - 6 - X(0), hMax, { relleno: 'd2', alfaRelleno: 0.07, radio: 0, alfa: p1 });
    const cab = yb - hMax - 10, lado = X(0) > W / 2 ? [6, 'left'] : [W - 6, 'right']; g.texto('gana A', X(0) - 8, cab, { alin: 'right', tam: 13, peso: 600, color: 'd1', alfa: p1 }); g.texto('gana B', X(0) + 8, cab, { tam: 13, peso: 600, color: 'd2', alfa: p1 });
    const n = f(2) > 0 ? Math.floor(MUESTRAS * f(2) ** 2) : 0, h = {}, p3 = tramo(f(3), 0, 0.6);
    if (p5 < 1) {
      for (let i = 0; i < n; i++) { const k = Math.round(d.difs[i] / BIN); h[k] = (h[k] ?? 0) + 1; }
      const tope = Math.max(120, ...Object.values(h));
      for (const [k, c] of Object.entries(h)) {
        const z = k * BIN, dentro = z >= d.lo - BIN / 2 && z <= d.hi + BIN / 2, x = X(z - BIN / 2) + 1, w = X(BIN) - X(0) - 2, al = (c / tope) * (hMax - 6);
        g.caja(x, yb - al, w, al, { relleno: 'd5', alfa: (dentro ? 0.85 : 0.85 - 0.55 * p3) * (1 - p5), radio: 2 });
        if (f(2) === 1 && f(4) === 0 && !est && al > 8) g.nota(x, yb - al, w, al, `${c} de ${MUESTRAS} exámenes con una diferencia ${BIN === 0.01 || chico ? 'de' : 'cercana a'} ${pc(z, 1)} puntos.`);
      }
    }
    g.linea(X(0), yb - hMax - 4, X(0), yb + 5, { color: 'mal', grosor: 2.5, raya: [6, 5], alfa: p1 });
    const g0 = d.b - d.a, pd = tramo(f(1), 0.4, 1);
    if (f(2) === 0) { g.circulo(X(g0), yb, 8, { relleno: 'd5', color: 'fondo', alfa: pd }); g.texto(`${g0 > 1e-9 ? '+' : ''}${pc(g0, 1)}`, limitar(X(g0), 26, W - 26), yb - 22, { alin: 'center', peso: 700, alfa: pd, halo: true }); }
    if (n) g.texto(`${n} exámenes`, lado[0], cab, { alin: lado[1], tam: 14, peso: 600, alfa: 1 - p3 });
    if (p3 > 0 && p5 < 1) {
      const y = yb - 5, a = X(d.lo), b = X(d.hi), c = (a + b) / 2, L = ((b - a) / 2) * p3, alfa = 1 - p5;
      g.linea(c - L, y, c + L, y, { color: 'tinta', grosor: 5, alfa }); [c - L, c + L].forEach((x) => g.linea(x, y - 9, x, y + 5, { color: 'tinta', grosor: 3, alfa }));
      g.texto(est ? `${pc(d.lo, 1)} a ${pc(d.hi, 1)}` : `95 %: de ${pc(d.lo, 1)} a ${pc(d.hi, 1)}`, lado[0], cab, { alin: lado[1], peso: 600, alfa: p3 * alfa });
    }
    // Un intervalo por tamaño de examen, sobre el mismo eje
    if (p5 > 0) {
      const hr = hMax / TAM.length, Y = (i) => yb - hMax + (i + 0.5) * hr, act = TAM.indexOf(d.n);
      g.caja(6, Y(act) - hr / 2 + 1, W - 12, hr - 2, { relleno: 'panel', color: 'lineaFuerte', alfa: p5 });
      g.linea(X(0), yb - hMax, X(0), yb, { color: 'mal', grosor: 2.5, raya: [6, 5], alfa: p5 }); g.linea(X(0.06), yb - hMax, X(0.06), yb, { color: 'd2', grosor: 2, raya: [2, 5], alfa: p5 });
      g.texto(est ? 'real: +6' : 'ventaja real: +6', est ? lado[0] : X(0.06) + 50, cab, { alin: est ? lado[1] : 'left', tam: 13, color: 'd2', alfa: p5 });
      d.otros.forEach((o, i) => {
        const e = i === act ? p5 : turno(tramo(f(4), 0.2, 1), i, TAM.length), y = mezcla(i === act ? yb - 5 : Y(i), Y(i), p5), c = X((o.lo + o.hi) / 2), L = ((X(o.hi) - X(o.lo)) / 2) * (i === act ? 1 : e), cruza = o.lo <= 1e-9 && o.hi >= -1e-9, col = cruza ? 'suave' : 'd5';
        g.linea(c - L, y, c + L, y, { color: col, grosor: i === act ? 7 : 4, alfa: e, punta: 'butt' }); [c - L, c + L].forEach((x) => g.linea(x, y - 7, x, y + 7, { color: col, grosor: 3, alfa: e }));
        g.circulo(X(o.b - o.a), y, i === act ? 7 : 4.5, { relleno: col, color: 'fondo', grosor: 2, alfa: e });
        g.texto(est ? String(o.n) : `${o.n} preguntas`, 12, y, { tam: 14, peso: i === act ? 700 : 500, alfa: e, halo: true }); g.texto(`${est ? '' : 'ancho '}${pc(o.hi - o.lo, 1)}`, W - 12, y, { alin: 'right', tam: 14, color: 'suave', peso: i === act ? 700 : 500, alfa: e, halo: true });
        if (f(4) === 1) g.zona(6, Y(i) - hr / 2 + 1, W - 12, hr - 2, 'n', String(o.n), { etiqueta: `Examen de ${o.n} preguntas: de ${pc(o.lo, 1)} a ${pc(o.hi, 1)} puntos`, puesto: i === act });
      });
      if (f(4) === 1) g.asa(X(d.b - d.a), Y(act), 'n', (_, y) => String(TAM[limitar(Math.floor((y - yb + hMax) / hr), 0, TAM.length - 1)]), { eje: 'y', r: 12, paso: hr, etiqueta: `Tamaño del examen: ${d.n} preguntas` });
    }
  },
};
