import { num, tramo, turno, limitar } from '../nucleo/lienzo.js';

const BASE = ['K', '7', 'M', '2', 'R', '4'], INICIO = [...BASE, 'K'], U = INICIO.length - 1;
// Acierto en la parte repetida durante el entrenamiento, medido en modulos/24-interpretabilidad/induccion.py
const MEDIDO = { 1: [4, 23, 29, 32, 35, 39], 2: [5, 82, 81, 100, 100, 99] };
/** Al tocar un símbolo pasa al siguiente. El último recorre todos; los demás, los que sirven para armar patrones. */
const siguiente = (i, s) => { const c = i === U ? BASE : [...new Set([BASE[i], 'K', '7', 'R'])]; return c[(c.indexOf(s) + 1) % c.length]; };
const lista = (xs, y = 'y') => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ${y} ${xs.at(-1)}` : xs[0]);

export default {
  titulo: 'La cabeza de inducción',
  entradilla: 'Dos piezas encadenadas que permiten a un modelo copiar un patrón que acaba de ver.',
  descripcion: 'En una secuencia de símbolos, una primera capa anota junto a cada uno cuál lo precedía. La segunda busca la nota que coincide con el símbolo actual y copia el símbolo que la lleva.',
  controles: [{ id: 'S', tipo: 'libre', valor: INICIO }, { id: 'capa1', tipo: 'libre', valor: true }],
  reto: { texto: 'Sin tocar los dos primeros símbolos ni el último, consigue que el modelo prefiera R antes que 7.', bien: 'El modelo reparte su atención entre todas las notas «K». Con más R que 7 detrás de una K, gana la R. No sabe qué es correcto: copia lo que más ha visto en ese texto.', solucion: { S: ['K', '7', 'K', 'R', 'K', 'R', 'K'], capa1: true }, paso: 4, logrado: (v, d) => v.S[0] === 'K' && v.S[1] === '7' && v.S[U] === 'K' && d.votos.length > 1 && d.votos[0][0] === 'R' && d.votos[0][1] > d.votos[1][1] },
  preparar({ S, capa1 }) {
    // La cabeza ideal reparte su atención a partes iguales entre las notas que coinciden y copia lo que hay encima de cada una.
    const ult = S[U], hay = S.map((_, i) => i).filter((i) => i && S[i - 1] === ult), van = capa1 ? hay : [], m = new Map();
    for (const i of van) m.set(S[i], (m.get(S[i]) ?? 0) + 1);
    const votos = [...m].sort((a, b) => b[1] - a[1]).map(([s, n]) => [s, n / van.length]), tras = [...new Set(hay.map((i) => S[i]))];
    return { S, ult, hay, van, capa1, votos, tras, mejores: votos.filter((x) => x[1] > votos[0][1] - 1e-9).map((x) => x[0]) };
  },
  pasos: (v, { ult, hay, van, capa1, votos, tras, mejores }) => {
    const una = van.length === 1;
    return [
      { titulo: '¿Qué viene ahora?', dur: 2.2, texto: `La secuencia es inventada, así que el modelo no la ha podido memorizar. ${!hay.length ? `Y ${ult} no había salido antes, así que no hay ninguna pista de qué va detrás.` : tras.length > 1 ? `Detrás de ${ult} ya han venido ${lista(tras)}, así que hay varias apuestas razonables.` : `Pero antes, detrás de ${ult} vino ${tras[0]}. Lo razonable es apostar por ${tras[0]}.`}`, pista: 'Toca los símbolos para escribir otra secuencia.' },
      { titulo: 'Primera capa: apuntar quién iba delante', dur: 3.6, texto: capa1 ? 'Una cabeza de atención mira siempre una posición atrás y copia lo que ve. Así cada símbolo lleva, además de lo que es, una nota con el anterior.' : 'Aquí está apagada, así que ningún símbolo lleva nota. Encendida, cada uno llevaría apuntado el anterior.', pista: 'Toca un símbolo y mira dónde cambia la nota.' },
      { titulo: 'Segunda capa: buscar la nota', dur: 3.4, texto: `La última posición es ${ult}, así que busca quién lleva la nota «${ult}». ${!capa1 ? 'Como la primera capa está apagada, no hay notas y no encuentra nada.' : una ? 'Compara su pregunta con todas las notas a la vez y solo coincide una.' : van.length ? `Compara su pregunta con todas las notas a la vez. Coinciden ${van.length} y reparte su atención entre ellas.` : 'Compara su pregunta con todas las notas a la vez y no coincide ninguna.'}`, pista: 'Repite un símbolo para que haya más coincidencias, o apaga la primera capa.' },
      { titulo: 'Copiar lo encontrado', dur: 2.2, texto: !van.length ? 'Sin ninguna nota que coincida no hay nada que copiar. Esta cabeza no puede ayudar y el modelo tendría que adivinar.' : una ? `Quien lleva esa nota es ${votos[0][0]}. La cabeza copia ese símbolo y el modelo lo propone como siguiente. Esto es una cabeza de inducción.` : votos.length === 1 ? `Las ${van.length} notas las lleva ${votos[0][0]}, así que lo copia sin dudar. Esto es una cabeza de inducción.` : `Copia lo que hay encima de cada nota, a partes iguales: ${lista(votos.map(([s, p]) => `${s} con un ${num(100 * p, 0)} %`))}. ${mejores.length > 1 ? 'Hay empate, así que duda.' : `Gana ${mejores[0]}, que es lo que más ha visto detrás de ${ult}.`}`, pista: 'Cambia símbolos y mira qué propone el modelo.' },
      { titulo: 'Con una sola capa no basta', dur: 3, texto: 'Sin la primera capa, nadie lleva notas y no hay nada que buscar. En el experimento de este módulo, con una capa se acierta el 39 % de la parte repetida, y con dos, el 99 %.' },
    ];
  },
  alto: (W) => (W < 560 ? 340 : 330),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, n = d.S.length + 1, izq = est ? 0 : 74, paso = Math.min(90, (W - izq) / n), l = Math.min(52, paso - 5), X = (i) => izq + (i + 0.5) * paso, y = 100, yn = 190, xs = X(n - 1);
    const p5 = tramo(f(4), 0, 0.15), a = 1 - p5, notas = d.capa1;
    if (a > 0) {
      if (!est) { g.texto('Símbolo', 0, y, { tam: 15, color: 'suave', alfa: a }); g.texto('Nota', 0, yn, { tam: 15, color: 'suave', alfa: tramo(f(1), 0, 0.2) * a }); }
      else g.texto('Nota: quién iba delante', 2, yn + 34, { tam: 13, color: 'suave', alfa: tramo(f(1), 0, 0.2) * a * (1 - tramo(f(2), 0, 0.15)) });
      const busca = tramo(f(2), 0, 0.2), hall = tramo(f(2), 0.75, 1);
      d.S.forEach((s, i) => {
        const e = turno(f(0), i, n) * a, x = X(i) - l / 2, sel = d.van.includes(i) && hall > 0;
        g.caja(x, y - l / 2, l, l, { relleno: 'panel', color: i === U ? 'tinta' : 'd1', grosor: i === U ? 3 : 2, alfa: e });
        if (sel) g.caja(x, y - l / 2, l, l, { relleno: 'marcador', color: 'marcadorTinta', grosor: i === U ? 3 : 2, alfa: hall * a });
        g.texto(s, X(i), y, { alin: 'center', tam: 21, peso: 700, alfa: e, color: sel && hall > 0.5 ? 'marcadorTinta' : 'tinta' });
        if (f(0) === 1 && f(4) === 0) g.zona(x, y - l / 2, l, l, 'S', (z) => z.map((t, j) => (j === i ? siguiente(i, t) : t)), { etiqueta: `Posición ${i + 1}: ${s}. Cambiarlo por ${siguiente(i, s)}` });
        // Capa 1: el símbolo anterior baja como nota
        if (f(1) > 0 && i) {
          const q = notas ? turno(f(1), i - 1, U, 0.3) : 0, b = tramo(q, 0.6, 1) * a, apaga = hall > 0 && !sel ? 1 - 0.55 * hall : 1;
          if (!notas) g.caja(x, yn - l / 2, l, l, { color: 'linea', raya: [4, 4], grosor: 1.5, alfa: tramo(f(1), 0, 0.3) * a });
          g.enlace(X(i - 1), y + l / 2 + 2, X(i), yn - l / 2 - 1, { vertical: true, color: 'd2', grosor: 2, p: q, alfa: a * (f(2) > 0 ? 1 - 0.75 * busca : 1) });
          if (q > 0 && q < 0.75) g.texto(d.S[i - 1], X(i - 1) + (X(i) - X(i - 1)) * tramo(q, 0.1, 0.75), y + (yn - y) * tramo(q, 0, 0.75), { alin: 'center', tam: 17, peso: 700, color: 'd3', halo: true, alfa: a });
          g.caja(x, yn - l / 2, l, l, { relleno: 'd3', alfaRelleno: sel ? 0.45 : 0.15, color: sel ? 'tinta' : 'd3', grosor: sel ? 3 : 1.5, alfa: b * apaga });
          g.texto(d.S[i - 1], X(i), yn, { alin: 'center', tam: 17, peso: 600, alfa: b * apaga });
          if (q === 1 && f(4) === 0) g.nota(x, yn - l / 2, l, l, `Nota de ${s}: delante iba ${d.S[i - 1]}.${f(2) === 1 ? (sel ? ` Coincide, así que recibe ${d.van.length > 1 ? `el ${num(100 / d.van.length, 0)} % de la atención` : 'toda la atención'}.` : ' No coincide.') : ''}`);
        }
      });
      // Hueco que hay que rellenar
      const pr = d.van.length ? tramo(f(3), 0.6, 1) : 0, gana = d.mejores.length === 1 ? d.mejores[0] : d.mejores.length < 3 ? d.mejores.join(est ? '/' : ' / ') : '?';
      g.caja(xs - l / 2, y - l / 2, l, l, { relleno: 'panel', color: 'd5', grosor: 2, raya: pr > 0 ? [] : [5, 5], alfa: turno(f(0), n - 1, n) * a });
      if (pr < 1) g.texto('?', xs, y, { alin: 'center', tam: 21, peso: 700, color: 'suave', alfa: turno(f(0), n - 1, n) * a * (1 - pr) });
      if (pr > 0) {
        g.caja(xs - l / 2, y - l / 2, l, l, { relleno: 'd5', alfaRelleno: 0.25, alfa: pr * a }); g.texto(gana, xs, y, { alin: 'center', tam: gana.length > 1 ? (est ? 14 : 17) : 21, peso: 700, alfa: pr * a });
        if (d.votos.length > 1) d.votos.forEach(([s, p], k) => g.texto(`${s} ${num(100 * p, 0)} %`, Math.min(W - 1, xs + l / 2), y + l / 2 + 14 + k * 16, { alin: 'right', tam: 13, peso: d.mejores.includes(s) ? 700 : 450, alfa: pr * a, halo: true }));
      }
      // Capa 2: la pregunta recorre las notas
      if (busca > 0) {
        const yq = yn + (est ? 100 : 90), w = est ? 166 : 200, xq = Math.min(X(U) - w / 2, W - w - 2);
        const viaje = tramo(f(2), 0.2, 0.7);
        if (notas) for (let i = 1; i <= U; i++) { const si = d.van.includes(i); g.enlace(X(U), yq - 20, X(i), yn + l / 2 + 3, { vertical: true, color: si ? 'd4' : 'lineaFuerte', grosor: si ? 2 + (2.5 * hall) / Math.sqrt(d.van.length) : 1.5, p: viaje, alfa: a * (si ? 1 : 0.9 - 0.75 * hall) }); }
        g.ficha(`¿Quién lleva «${d.ult}»?`, xq, yq - 20, w, 40, { color: 'd4', grosor: 2, peso: 600, tam: 15, alfa: busca * a });
        if (!d.van.length) g.texto('nadie', xq + w / 2, yq - 34, { alin: 'center', tam: 14, peso: 600, color: 'mal', halo: true, alfa: hall * a });
      }
      // Interruptor de la primera capa
      if (f(1) > 0) {
        const w = est ? 118 : 210, yb = yn + (est ? 80 : 70), pb = tramo(f(1), 0.7, 1) * a;
        g.ficha(est ? `Capa 1: ${notas ? 'sí' : 'no'}` : `Primera capa: ${notas ? 'encendida' : 'apagada'}`, 1, yb, w, 40, { relleno: notas ? 'd2' : 'panel', alfaRelleno: notas ? 0.2 : 1, color: notas ? 'd2' : 'lineaFuerte', grosor: 2, peso: 600, tam: 14, alfa: pb });
        if (f(1) === 1 && f(4) === 0) g.zona(1, yb, w, 40, 'capa1', !notas, { etiqueta: notas ? 'Primera capa encendida. Apagarla' : 'Primera capa apagada. Encenderla', puesto: notas });
      }
      // Copia: un arco por encima por cada nota encontrada
      if (f(3) > 0 && d.van.length) {
        const q = tramo(f(3), 0, 0.65), y0 = y - l / 2 - 5;
        d.van.forEach((i, j) => {
          const x1 = X(i), h = (est ? 34 : 38) + 26 * ((xs - x1) / (xs - X(1))), P = (t) => [(x1 + xs) / 2 - ((xs - x1) / 2) * Math.cos(Math.PI * t), y0 - Math.sin(Math.PI * t) * h], ps = [];
          for (let k = 0; k <= 60 * q; k++) if (k < 57) ps.push(P(k / 60));
          g.camino(ps, { color: 'd5', grosor: 3.5, alfa: a });
          if (q < 1) g.texto(d.S[i], ...P(q), { alin: 'center', tam: 18, peso: 700, color: 'd5', halo: true, alfa: a }); else if (!j) g.flecha(xs - 1, y0 - 12, xs, y0 + 2, { color: 'd5', grosor: 3.5, punzon: 12, alfa: a });
          if (!j) g.texto('copiar', (x1 + xs) / 2, y0 - h + (d.van.length > 1 ? 0 : 14), { alin: 'center', tam: 14, peso: 600, halo: true, alfa: tramo(f(3), 0.75, 1) * a });
        });
      }
    }
    if (p5 > 0) {
      const xi = 46, w = W - xi - (est ? 74 : 96), yb = H - 42, h = yb - 44, Y = (z) => yb - (z / 100) * h;
      g.texto('Aciertos en la parte repetida', 4, 12, { tam: 14, color: 'suave', alfa: p5 });
      [0, 50, 100].forEach((z) => { g.linea(xi, Y(z), xi + w, Y(z), { grosor: 1, alfa: p5 }); g.texto(`${z} %`, xi - 8, Y(z), { alin: 'right', tam: 13, color: 'suave', alfa: p5 }); });
      g.texto('Empieza', xi, yb + 20, { tam: 13, color: 'suave', alfa: p5 }); g.texto(est ? 'Acaba' : 'Acaba el entrenamiento', xi + w, yb + 20, { alin: 'right', tam: 13, color: 'suave', alfa: p5 });
      const s = tramo(f(4), 0.2, 0.9) * 5, arriba = [];
      for (const [k, c] of [[2, 'd2'], [1, 'd1']]) {
        const D = MEDIDO[k], ps = [];
        for (let i = 0; i <= Math.floor(s); i++) ps.push([xi + (i / 5) * w, Y(D[i])]);
        const i = Math.floor(s), r = s - i; if (r > 0) ps.push([xi + (s / 5) * w, Y(D[i] + (D[i + 1] - D[i]) * r)]);
        // Entre las dos curvas queda lo que aporta la segunda capa
        if (k === 2) arriba.push(...ps); else g.camino([...arriba, ...[...ps].reverse()], { cerrar: true, relleno: 'd2', alfaRelleno: 0.12, alfa: p5 });
        g.camino(ps, { color: c, grosor: 3, alfa: p5 }); ps.forEach(([x, yy], j) => j <= i && g.circulo(x, yy, 4.5, { relleno: c, alfa: p5 }));
        g.texto(`${k} ${k > 1 ? 'capas' : 'capa'}`, xi + w + 12, Y(D[5]), { peso: 600, tam: 15, alfa: limitar(tramo(f(4), 0.85, 1)) });
      }
      if (f(4) === 1) for (let i = 0; i < 6; i++) g.nota(Math.max(0, xi + (i / 5) * w - w / 10), 40, w / 5, yb - 36, `Tras ${300 * i} pasos de entrenamiento: ${MEDIDO[1][i]} % con una capa y ${MEDIDO[2][i]} % con dos.`);
    }
  },
};
