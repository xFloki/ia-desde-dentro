import { num, tramo, turno, limitar, mezcla, azar } from '../nucleo/lienzo.js';

const VACIO = '_', T = 9;
// Lo que el modelo ve más probable en cada instante (escrito a mano) y el mismo camino sin el vacío que separa la letra doble.
const PALABRAS = {
  calle: { camino: 'cca_l_lee', junto: 'cca_lllee', otros: ['c_al_l_ee', 'ccal__lle', 'callll_le', '_cal_leee'] },
  perro: { camino: 'pee_r_roo', junto: 'pee_rrroo', otros: ['p_er_r_oo', 'ppee_r_ro', 'perrr_roo', '_per_rooo'] },
  llave: { camino: 'l_laavvee', junto: 'lllaavvee', otros: ['l_l_a_v_e', 'll_lavvee', '_l_lla_ve', 'l__lavee_'] },
};
const grupos = (c) => { const g = []; [...c].forEach((s, i) => { const u = g.at(-1); u && u.s === s ? (u.b = i) : g.push({ s, a: i, b: i }); }); return g; };
const leer = (c) => grupos(c).map((x) => x.s).filter((s) => s !== VACIO).join('');
const preparar = ({ palabra }) => {
  const { camino, junto, otros } = PALABRAS[palabra], letras = [...new Set(palabra), VACIO], r = azar(5);
  const P = [...camino].map((s) => { const w = letras.map((x) => (x === s ? 3.2 + 1.6 * r() : 0.12 + 0.75 * r())), t = w.reduce((a, b) => a + b); return w.map((x) => x / t); });
  // Suma de todos los caminos con programación dinámica; con pesos 1 los cuenta.
  const suma = (peso) => {
    const e = [VACIO, ...[...palabra].flatMap((s) => [s, VACIO])]; let al = e.map((s, i) => (i < 2 ? peso(0, s) : 0));
    for (let t = 1; t < T; t++) al = al.map((_, i) => (al[i] + (al[i - 1] ?? 0) + (i > 2 && e[i] !== VACIO && e[i] !== e[i - 2] ? al[i - 2] : 0)) * peso(t, e[i]));
    return al.at(-1) + al.at(-2);
  };
  return { palabra, camino, junto, otros, letras, P, caminos: suma(() => 1), total: suma((t, s) => P[t][letras.indexOf(s)]), mejor: P.reduce((a, p) => a * Math.max(...p), 1), posibles: letras.length ** T };
};
const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ').replace(/^(\d) (\d{3})$/, '$1$2');

export default {
  titulo: 'De la voz a las letras',
  entradilla: 'Cómo aprende un modelo a transcribir sin que nadie le diga cuándo suena cada letra.',
  descripcion: 'El modelo da un símbolo por cada instante de audio, incluido un vacío. Se unen los repetidos seguidos, se quitan los vacíos y queda la palabra. Muchos caminos distintos dan el mismo texto y sus probabilidades se suman.',
  controles: [{ id: 'palabra', etiqueta: 'Palabra', tipo: 'opciones', valor: 'calle', opciones: Object.keys(PALABRAS).map((p) => [p, p]) }],
  preparar,
  pasos: (v, d) => [
    { titulo: 'Un símbolo por instante', dur: 3.8, texto: 'El audio se corta en instantes. En cada uno, el modelo reparte su probabilidad entre las letras y un vacío, que significa «aquí no hay letra nueva». Las probabilidades del dibujo están escritas a mano.' },
    { titulo: 'Se unen los repetidos', dur: 2.4, texto: 'Una letra puede durar varios instantes. Si el mismo símbolo sale varias veces seguidas, cuenta como uno.' },
    { titulo: 'Se quitan los vacíos', dur: 2.6, texto: `Al borrar los vacíos queda «${d.palabra}». Nadie ha tenido que apuntar en qué momento empezaba cada letra.` },
    { titulo: 'El vacío permite las letras dobles', dur: 3, texto: `Si no hubiera un vacío entre las dos «${/(.)\1/.exec(d.palabra)[1]}», se unirían en una. El mismo audio se leería «${leer(d.junto)}».` },
    { titulo: 'Muchos caminos, un solo texto', dur: 4, texto: `De los ${miles(d.posibles)} caminos posibles, ${miles(d.caminos)} dan «${d.palabra}». La probabilidad del texto es la suma de todos: un ${num(100 * d.total, 1)} %, cuando el mejor camino por sí solo tiene un ${num(100 * d.mejor, 1)} %. Al entrenar se sube esa suma.` },
  ],
  alto: (W) => (W < 560 ? 390 : 380),
  dibujar(g, { W, H, f, d }) {
    const est = W < 560, izq = est ? 50 : 120, c = Math.min(66, (W - izq) / T), l = est ? 26 : 30, X = (i) => izq + (i + 0.5) * c, y0 = est ? 26 : 24;
    const L = d.letras, yC = y0 + L.length * l + 34, yU = yC + 62, yT = yU + 72, fin = tramo(f(4), 0, 0.15), a = 1 - fin, junto = f(3) > 0, camb = tramo(f(3), 0.05, 0.3);
    const nom = (s) => (s === VACIO ? '∅' : s), caj = Math.min(c - 3, 44), alt = est ? 32 : 36;
    if (a > 0) {
      g.texto('Instantes', est ? W - 2 : izq, 8, { alin: est ? 'right' : 'left', tam: 13, color: 'suave', alfa: a });
      const av = f(0) * 1.25 * T;
      L.forEach((s, k) => {
        g.texto(s === VACIO ? 'vacío' : s, izq - 10, y0 + (k + 0.5) * l, { alin: 'right', tam: s === VACIO ? 13 : 17, peso: 600, alfa: a });
        for (let t = 0; t < T; t++) { const q = tramo(av, t, t + 1) * a * (1 - 0.55 * camb); g.caja(X(t) - c / 2 + 1, y0 + k * l + 1, c - 2, l - 2, { relleno: 'panel', color: 'linea', grosor: 1, radio: 3, alfa: a }); g.caja(X(t) - c / 2 + 1, y0 + k * l + 1, c - 2, l - 2, { relleno: 'd2', alfaRelleno: d.P[t][k], radio: 3, alfa: q }); }
      });
      if (!est) { g.texto('Más probable', 0, yC, { tam: 14, color: 'suave', alfa: tramo(f(0), 0.2, 0.4) * a }); g.texto('Unidos', 0, yU, { tam: 14, color: 'suave', alfa: tramo(f(1), 0, 0.3) * a }); g.texto('Texto', 0, yT, { tam: 14, color: 'suave', alfa: tramo(f(2), 0, 0.3) * a }); }
      else { g.texto('Camino', 0, yC, { tam: 12, color: 'suave', alfa: tramo(f(0), 0.2, 0.4) * a }); g.texto('Unidos', 0, yU, { tam: 12, color: 'suave', alfa: tramo(f(1), 0, 0.3) * a }); g.texto('Texto', 0, yT, { tam: 12, color: 'suave', alfa: tramo(f(2), 0, 0.3) * a }); }
      const pinta = (C, al, uni, tex, marca) => {
        if (al <= 0) return;
        [...C].forEach((s, t) => {
          const q = tramo(av, t + 0.6, t + 1.6) * al, k = L.indexOf(s), dif = marca && s !== d.camino[t];
          if (!marca) g.caja(X(t) - c / 2 + 1, y0 + k * l + 1, c - 2, l - 2, { color: 'tinta', grosor: 2.5, radio: 3, alfa: q });
          g.caja(X(t) - caj / 2, yC - alt / 2, caj, alt, { relleno: dif ? 'marcador' : 'panel', color: s === VACIO ? 'lineaFuerte' : 'd2', grosor: 1.5, raya: s === VACIO ? [4, 4] : [], alfa: q, radio: 4 });
          g.texto(nom(s), X(t), yC, { alin: 'center', tam: 17, peso: 600, alfa: q, color: dif ? 'marcadorTinta' : s === VACIO ? 'suave' : 'tinta' });
        });
        const G = grupos(C), vis = G.filter((x) => x.s !== VACIO), xm = izq + (T * c) / 2;
        G.forEach((x, i) => {
          const q = turno(uni, i, G.length, 0.6) * al, xa = X(x.a) - caj / 2, xb = X(x.b) + caj / 2, m = (xa + xb) / 2, w = mezcla(xb - xa, Math.min(caj, 40), tramo(q, 0.4, 1)), es = s0(x);
          if (q <= 0) return;
          g.camino([[xa, yC + alt / 2 + 3], [m - 6, yU - alt / 2 - 3], [m + 6, yU - alt / 2 - 3], [xb, yC + alt / 2 + 3]], { relleno: 'lineaFuerte', alfaRelleno: 0.25, cerrar: true, alfa: q });
          g.caja(m - w / 2, yU - alt / 2, w, alt, { relleno: 'panel', color: es ? 'lineaFuerte' : 'd2', grosor: 2, raya: es ? [4, 4] : [], radio: 4, alfa: q * (es ? 1 - 0.6 * tramo(tex, 0, 0.3) : 1) });
          g.texto(nom(x.s), m, yU, { alin: 'center', tam: 18, peso: 700, alfa: q * (es ? 1 - 0.45 * tramo(tex, 0, 0.3) : 1), color: es ? 'suave' : 'tinta' });
          if (!es && tex > 0) {
            const j = vis.indexOf(x), p = tramo(tex, 0.25 + j * 0.06, 0.65 + j * 0.06), xf = xm + (j - (vis.length - 1) / 2) * 40;
            g.caja(mezcla(m, xf, p) - 18, mezcla(yU, yT, p) - 20, 36, 40, { relleno: 'd5', alfaRelleno: 0.22, color: 'd5', grosor: 2, radio: 4, alfa: al * tramo(p, 0, 0.3) });
            g.texto(x.s, mezcla(m, xf, p), mezcla(yU, yT, p), { alin: 'center', tam: 22, peso: 700, alfa: al * tramo(p, 0, 0.3) });
          }
        });
      };
      pinta(d.camino, a * (junto ? 1 - tramo(f(3), 0, 0.15) : 1), f(1), f(2));
      if (junto) pinta(d.junto, a * tramo(f(3), 0.15, 0.3), tramo(f(3), 0.3, 0.6), limitar((f(3) - 0.6) / 0.4), true);
    }
    if (fin > 0) {
      const filas = [d.camino, ...d.otros], cc = est ? 23 : 38, w = est ? 74 : 130, xt = W - w, yy = 34, sep = est ? 50 : 54, ym = yy + 2 * sep;
      g.texto('Algunos caminos', 2, 6, { tam: 13, color: 'suave', alfa: fin });
      filas.forEach((C, i) => {
        const q = turno(f(4), i + 1, 7, 0.5), y = yy + i * sep;
        [...C].forEach((s, t) => { g.caja(2 + t * (cc - (est ? 1 : 0)), y - 15, cc - 3, 30, { relleno: s === VACIO ? 'fondo' : 'panel', color: s === VACIO ? 'lineaFuerte' : 'd2', raya: s === VACIO ? [3, 3] : [], grosor: 1.5, radio: 4, alfa: q * fin }); g.texto(nom(s), 2 + t * (cc - (est ? 1 : 0)) + (cc - 3) / 2, y, { alin: 'center', tam: est ? 15 : 17, peso: 600, color: s === VACIO ? 'suave' : 'tinta', alfa: q * fin }); });
        g.enlace(2 + T * (cc - (est ? 1 : 0)) + 2, y, xt - 4, ym, { color: 'd5', grosor: 2, p: q, alfa: fin });
      });
      const b = tramo(f(4), 0.75, 1);
      g.caja(xt, ym - 24, w - 2, 48, { relleno: 'd5', alfaRelleno: 0.22, color: 'd5', grosor: 2.5, alfa: b }); g.texto(d.palabra, xt + w / 2 - 1, ym, { alin: 'center', tam: est ? 21 : 26, peso: 700, alfa: b });
      g.texto(`y ${miles(d.caminos - filas.length)} caminos más`, 2, yy + 5 * sep - 4, { tam: 16, peso: 600, alfa: b });
    }
  },
};
const s0 = (x) => x.s === VACIO;
