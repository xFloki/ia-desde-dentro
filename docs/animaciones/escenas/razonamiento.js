import { tramo, turno, limitar, num } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

const INICIO = [8, 6, 5, 2, 3, 0], N = INICIO.length, LARGA = 30;
// Cada parcial se calcula a partir del anterior. Si un paso falla (+1 o −1), los siguientes suman bien sobre un dato malo.
const cadena = (cifras, errores) => { let p = 0; return cifras.map((c, i) => { const suma = p + c, antes = p; p = (suma + errores[i] + 10) % 10; return { antes, suma, sale: p }; }); };
// Acierto medido en modulos/23-razonamiento/paso_a_paso.py
const MEDIDO = [['300', 11, 100], ['3000', 9, 100], ['30 000', 10, 100]];
const pct = (p, n) => { const x = Math.round(100 * p ** n); return x ? `el ${x} %` : 'menos del 1 %'; };
const ORD = ['1', '2', '3', '4', '5', '6'], lista = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} y ${a.at(-1)}` : a[0]), signo = (e) => (e > 0 ? '+1' : '−1');

export default {
  titulo: 'Pensar paso a paso',
  entradilla: 'Por qué un modelo acierta más si escribe los pasos antes de contestar.',
  descripcion: 'Una red suma seis cifras y da la última del resultado. De golpe acierta como al azar. Si escribe cada resultado parcial y se apoya en él, acierta siempre, aunque un error en un paso estropea todos los siguientes.',
  // errores: 0 si el paso va bien, 1 si se pasa por uno, −1 si se queda corto. fallo: porcentaje de fallos por paso.
  controles: [{ id: 'cifras', tipo: 'libre', valor: INICIO }, { id: 'errores', tipo: 'libre', valor: [0, 1, 0, 0, 0, 0] }, { id: 'fallo', tipo: 'libre', valor: 5 }],
  reto: { texto: 'Haz que fallen al menos dos pasos y que, aun así, la respuesta final salga bien.', bien: 'Un error de más y otro de menos se anulan. Que la respuesta sea correcta no demuestra que los pasos lo sean, y por eso también se revisa el razonamiento.', solucion: { errores: [0, 1, 0, 0, -1, 0] }, paso: 5, logrado: (v, d) => d.F.length > 1 && d.ok },
  preparar({ cifras, errores, fallo }) {
    const bien = cadena(cifras, Array(N).fill(0)), mala = cadena(cifras, errores), F = errores.flatMap((e, i) => (e ? [i] : []));
    return { cifras, errores, fallo, bien, mala, F, suma: cifras.reduce((a, b) => a + b, 0), ok: bien[N - 1].sale === mala[N - 1].sale };
  },
  pasos: (v, { suma, bien, F, ok, fallo }) => {
    const q = 1 - fallo / 100, sigue = `Con un ${fallo} % de fallos por paso, una cadena de 6 llega sin ninguno ${pct(q, 6)} de las veces, y una de 30, ${pct(q, LARGA)}.`;
    const que = !F.length ? 'Sin fallos, la cadena llega bien.' : F.length === 1 ? `Aquí el paso ${ORD[F[0]]} se equivoca por uno${F[0] < N - 1 ? ' y los demás, aunque sumen bien, parten de un dato malo' : ' y ya no queda ninguno que lo compruebe'}.`
      : ok ? `Fallan los pasos ${lista(F.map((i) => ORD[i]))}, pero sus errores se anulan y la respuesta sale bien por casualidad.` : `Fallan los pasos ${lista(F.map((i) => ORD[i]))}, y sus errores no llegan a anularse.`;
    return [
      { titulo: 'Una suma sencilla', dur: 2.4, texto: `Hay que sumar seis cifras y decir solo la última del resultado. Suman ${suma}, así que la respuesta es ${suma % 10}.`, pista: 'Toca una cifra para cambiarla.' },
      { titulo: 'De golpe no lo consigue', dur: 3, texto: 'Una red recibe las seis cifras a la vez y tiene que contestar en una sola pasada. Tras ver 30 000 ejemplos acierta el 10 %, lo mismo que eligiendo al azar.' },
      { titulo: 'Paso a paso, cada cuenta es fácil', dur: 6.5, texto: `Ahora la red recibe el último parcial y una cifra, y escribe el parcial siguiente: ${bien.map((x) => x.sale).join(', ')}. Es la misma red seis veces, y cada resultado escrito le sirve de apunte.`, pista: 'Toca una cifra: solo cambian los parciales que vienen detrás.' },
      { titulo: 'La diferencia es enorme', dur: 2.8, texto: 'La que escribe los pasos acierta el 100 % con solo 300 ejemplos. Las dos se entrenan durante las mismas iteraciones. Es un experimento pequeño, y puedes repetirlo con el código de este módulo.' },
      { titulo: 'Un error se arrastra', dur: 5, texto: `${que} ${sigue}`, pista: 'Toca una red para que se equivoque. Arrastra la barra para cambiar los fallos por paso.' },
    ];
  },
  alto: () => 452,
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, izq = est ? 0 : 80, paso = (W - izq) / N, l = est ? 40 : 52, X = (i) => izq + (i + 0.5) * paso, ult = f(4) > 0;
    const graf = f(3) > 0 && !ult ? tramo(f(3), 0, 0.2) : ult ? 1 - tramo(f(4), 0, 0.12) : 0, viva = 1 - graf;
    const yC = est ? 44 : ult ? 30 : 42, dy = ult ? 86 : est ? 112 : 130, yR = yC + dy, yP = yR + dy, quieta = viva === 1;
    const cambiar = (i) => g.zona(X(i) - l / 2, yC - l / 2, l, l, 'cifras', (c) => c.map((x, j) => (j === i ? (x + 1) % 10 : x)), { etiqueta: `Cifra ${i + 1}: ${d.cifras[i]}. Toca para sumarle uno` });
    if (viva > 0) {
      if (est) g.texto('Cifras', 4, 10, { tam: 13, color: 'suave', alfa: viva }); else g.texto('Cifras', 4, yC, { tam: 15, color: 'suave', alfa: viva });
      d.cifras.forEach((c, i) => {
        g.ficha(String(c), X(i) - l / 2, yC - l / 2, l, l, { color: 'd1', grosor: 2, tam: 21, peso: 600, alfa: turno(f(0), i, N) * viva });
        if (f(0) === 1 && (f(1) === 0 || (f(2) === 1 && f(3) === 0) || f(4) === 1)) cambiar(i);
      });
      if (f(1) === 0) {
        // Una recta con lo que aporta cada cifra: la decena no cuenta, solo lo que sobra
        const a = tramo(f(0), 0.5, 0.8), s = tramo(f(0), 0.75, 1), xb = est ? 8 : izq + 20, wb = W - xb - (est ? 8 : 20), yb = yR + 92, u = wb / Math.max(20, d.suma); let x = xb;
        g.texto(`${d.cifras.join(' + ')} = ${d.suma}`, W / 2, yR - 14, { alin: 'center', tam: est ? 20 : 28, peso: 600, alfa: a });
        g.texto('Última cifra:', W / 2 + 14, yR + 38, { alin: 'right', tam: 17, color: 'suave', alfa: s }); g.ficha(String(d.suma % 10), W / 2 + 28, yR + 38 - l / 2, l, l, { color: 'd5', grosor: 2.5, tam: 21, peso: 700, alfa: s });
        for (let i = 0; i < d.suma; i++) { const suelta = i >= d.suma - (d.suma % 10); g.caja(x, yb, u - 2, 22, { relleno: suelta ? 'd5' : 'd1', alfaRelleno: suelta ? 1 : 0.3, color: suelta ? 'd5' : 'd1', grosor: 1, radio: 2, alfa: a * turno(tramo(f(0), 0.5, 1), i, d.suma, 0.9) }); x += u; }
        for (let k = 0; k < Math.floor(d.suma / 10); k++) { const x1 = xb + k * 10 * u, x2 = x1 + 10 * u - 2; g.camino([[x1, yb + 28], [x1, yb + 34], [x2, yb + 34], [x2, yb + 28]], { color: 'lineaFuerte', grosor: 1.5, alfa: s }); g.texto('10', (x1 + x2) / 2, yb + 48, { alin: 'center', tam: 13, color: 'suave', alfa: s }); }
        if (d.suma % 10) g.texto(est ? `${d.suma % 10}` : `quedan ${d.suma % 10}`, xb + (d.suma - (d.suma % 10) / 2) * u - (est ? 0 : 1), yb + 48, { alin: 'center', tam: 14, peso: 700, color: 'd5', alfa: s });
      }
    }
    if (f(1) > 0 && f(2) < 0.12) {
      const a = 1 - tramo(f(2), 0, 0.1), q = tramo(f(1), 0.05, 0.4), m = izq + (N * paso) / 2, w = est ? 170 : 240;
      d.cifras.forEach((_, i) => g.enlace(X(i), yC + l / 2, m + (i - 2.5) * (est ? 18 : 26), yR - 28, { vertical: true, color: 'd1', grosor: 2.5, p: q, alfa: a }));
      nodo(g, 'Red, una pasada', m - w / 2, yR - 28, w, 56, { color: 'd2', alfa: a, tam: 17 });
      g.flecha(m, yR + 32, m, yP - l / 2 - 6, { color: 'd2', grosor: 3, p: tramo(f(1), 0.45, 0.65), alfa: a });
      const b = tramo(f(1), 0.65, 1) * a;
      g.ficha('?', m - l / 2, yP - l / 2, l, l, { color: 'mal', grosor: 2.5, tam: 24, peso: 700, alfa: b });
      g.texto('Acierta el 10 %, como al azar', m, yP + 52, { alin: 'center', tam: 17, peso: 600, alfa: b });
      // Una de cada diez respuestas es buena
      for (let i = 0; i < 10; i++) g.circulo(m + (i - 4.5) * 24, yP + 84, 8, { relleno: i ? undefined : 'd5', color: i ? 'mal' : 'd5', grosor: 2, alfa: b });
    }
    const av = ult ? limitar((f(4) - 0.12) / 0.7) * N : limitar((f(2) - 0.12) / 0.86) * N;
    if ((f(2) > 0.1 || ult) && viva > 0) {
      const R = ult ? d.mala : d.bien, wR = est ? 44 : 64, a0 = viva * (ult ? 1 : tramo(f(2), 0.1, 0.16));
      if (!est) { g.texto('Red', 4, yR, { tam: 15, color: 'suave', alfa: a0 }); g.texto('Escrito', 4, yP, { tam: 15, color: 'suave', alfa: a0 }); g.texto('Cuenta', 4, yP + l / 2 + 18, { tam: 15, color: 'suave', alfa: a0 }); }
      for (let i = 0; i < N; i++) {
        const q = limitar(av - i); if (q <= 0) continue;
        const e = ult ? d.errores[i] : 0, mal = R[i].sale !== d.bien[i].sale, b = tramo(q, 0.6, 0.9) * viva, viene = i && R[i - 1].sale !== d.bien[i - 1].sale;
        if (i) g.enlace(X(i - 1) + l / 2, yP, X(i) - wR / 2 + 6, yR + 20, { color: viene ? 'mal' : 'd5', grosor: viene ? 4 : 2.5, p: tramo(q, 0, 0.4), alfa: viva });
        g.flecha(X(i), yC + l / 2 + 2, X(i), yR - 22, { color: 'd1', p: tramo(q, 0, 0.4), alfa: viva });
        nodo(g, e ? `falla ${signo(e)}` : 'red', X(i) - wR / 2, yR - 20, wR, 40, { color: e ? 'mal' : 'd2', activo: q < 1 ? 1 : 0, alfa: viva * tramo(q, 0.2, 0.45), tam: est ? 14 : 15 });
        g.flecha(X(i), yR + 22, X(i), yP - l / 2 - 2, { color: e ? 'mal' : 'd2', p: tramo(q, 0.45, 0.7), alfa: viva });
        g.caja(X(i) - l / 2, yP - l / 2, l, l, { relleno: 'panel', color: mal ? 'mal' : 'd5', grosor: i === N - 1 ? 3.5 : 2, alfa: b });
        g.caja(X(i) - l / 2, yP - l / 2, l, l, { relleno: mal ? 'mal' : 'd5', alfaRelleno: 0.18, alfa: b });
        g.texto(String(R[i].sale), X(i), yP, { alin: 'center', tam: 21, peso: 700, alfa: b });
        g.texto(est ? `${R[i].antes}+${d.cifras[i]}=${R[i].suma}` : `${R[i].antes} + ${d.cifras[i]} = ${R[i].suma}`, X(i), yP + l / 2 + (est ? 14 : 18), { alin: 'center', tam: est ? 12 : 14, color: 'suave', alfa: b });
        if (f(4) === 1) {
          g.zona(X(i) - wR / 2, yR - 20, wR, 40, 'errores', (z) => z.map((x, j) => (j === i ? { 0: 1, 1: -1, [-1]: 0 }[x] : x)), { etiqueta: `Paso ${i + 1}: ${e > 0 ? 'se pasa por uno' : e ? 'se queda corto por uno' : 'va bien'}. Toca para cambiarlo`, puesto: !!e });
          g.nota(X(i) - l / 2, yP - l / 2, l, l, `Paso ${i + 1}: ${R[i].antes} más ${d.cifras[i]} son ${R[i].suma}, así que toca escribir ${R[i].suma % 10}. ${e ? `Ha escrito ${R[i].sale}.` : viene ? 'La cuenta está bien, pero partía de un dato malo.' : 'Es lo que ha escrito.'}`);
        }
      }
      const fin = tramo(av, N - 0.2, N) * viva, r = R[N - 1].sale, ok = r === d.bien[N - 1].sale;
      g.texto(`Respuesta: ${r}. ${!ok ? `Tenía que ser ${d.bien[N - 1].sale}` : ult && d.F.length > 1 ? 'Bien, por casualidad' : 'Correcta'}`, W - 4, yP + l / 2 + (est ? 38 : 44) + (ult ? 0 : 14), { alin: 'right', tam: 17, peso: 600, color: ok ? 'tinta' : 'mal', alfa: fin });
    }
    // Cuántas cadenas llegan enteras según lo largas que sean
    if (ult) {
      const a = tramo(f(4), 0.8, 1), y1 = H - 24, y0 = est ? 326 : 312, h = y1 - y0, xb = est ? 6 : izq, w = W - xb - 4, u = w / LARGA, q = 1 - d.fallo / 100, B = (n) => q ** n * h;
      g.texto(est ? 'Cadenas sin ningún fallo' : 'Cadenas que llegan sin ningún fallo, según los pasos que tengan', xb, y0 - 16, { tam: 13, color: 'suave', alfa: a });
      g.texto(`${d.fallo} % por paso`, W - 4, y0 - 16, { alin: 'right', tam: 13.5, peso: 700, color: 'd4', alfa: a });
      for (let n = 1; n <= LARGA; n++) { const x = xb + (n - 1) * u, marca = n === N || n === LARGA; g.caja(x, y0, u - 2, h, { relleno: 'mal', alfaRelleno: 0.12, radio: 2, alfa: a }); g.caja(x, y1 - B(n) * a, u - 2, B(n) * a, { relleno: 'd5', alfaRelleno: marca ? 1 : 0.45, radio: 2, alfa: a }); }
      g.linea(xb, y1, W - 4, y1, { color: 'lineaFuerte', grosor: 1.5, alfa: a });
      [[1, '1', 'left'], [N, '6 pasos', 'center'], [LARGA, '30 pasos', 'right']].forEach(([n, s, alin]) => g.texto(s, alin === 'left' ? xb : alin === 'right' ? W - 4 : xb + (n - 0.5) * u, y1 + 14, { alin, tam: 13, color: 'suave', alfa: a }));
      const x6 = xb + (N - 0.5) * u, por = (n) => { const x = 100 * q ** n; return `${x < 0.5 ? '<1' : num(x, 0)} %`; };
      g.texto(por(N), x6 + 24, Math.min(y1 - 12, y1 - B(N) + 2), { tam: 16, peso: 700, alfa: a, halo: true }); g.texto(por(LARGA), W - 4, Math.min(y1 - 12, y1 - B(LARGA) - 12), { alin: 'right', tam: 16, peso: 700, alfa: a, halo: true });
      if (f(4) === 1) { g.circulo(x6 - 1, y1 - B(N), 6, { relleno: 'd4', color: 'fondo', grosor: 2 }); g.asa(x6 - 1, y1 - B(N), 'fallo', (_, y) => limitar(Math.round(100 * (1 - limitar((y1 - y) / h, 0.01, 1) ** (1 / N))), 1, 20), { eje: 'y', r: 12, etiqueta: `Fallos por paso: ${d.fallo} %` }); }
    }
    if (graf > 0) {
      const xi = est ? 8 : 140, w = W - xi - 66;
      g.texto('Aciertos según los ejemplos vistos', 4, 12, { tam: 14, color: 'suave', alfa: graf });
      MEDIDO.forEach(([n, a, b], i) => {
        const y = est ? 72 + i * 104 : 80 + i * 130, hb = est ? 24 : 38, q = tramo(f(3), 0.15 + i * 0.12, 0.6 + i * 0.12);
        g.texto(`${n} ejemplos`, 4, est ? y - 27 : y + hb / 2 + 3, { tam: 15, peso: 600, alfa: graf });
        [[a, 'd1', 'de golpe'], [b, 'd5', 'paso a paso']].forEach(([z, c, s], k) => {
          const yy = y + k * (hb + 6); g.caja(xi, yy - hb / 2, (z / 100) * w * q, hb, { relleno: c, radio: 3, alfa: graf });
                    if (!k && !est) { g.linea(xi + 0.1 * w, y - hb / 2 - 6, xi + 0.1 * w, y + hb / 2 + 2, { color: 'mal', grosor: 2.5, raya: [5, 4], alfa: q * graf }); if (!i) g.texto('al azar', xi + 0.1 * w, y - hb / 2 - 16, { alin: 'center', tam: 13, color: 'mal', alfa: q * graf }); }
          g.texto(`${z} %`, xi + (z / 100) * w * q + 12, yy, { peso: 700, tam: 16, alfa: q * graf, halo: true });
          if (k === 0) g.texto(s, xi + (z / 100) * w * q + 58, yy, { tam: 14, color: 'suave', alfa: q * graf });
          else g.texto(s, xi + 10, yy, { tam: 14, peso: 600, color: 'fondo', alfa: q * graf });
        });
      });
    }
  },
};
