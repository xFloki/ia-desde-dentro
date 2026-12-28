import { num, tramo, turno } from '../nucleo/lienzo.js';

// Candidatas y probabilidades escritas a mano; el filtro y el reparto se calculan.
const TURNOS = [
  { hecho: '', regla: 'Tiene que empezar por {', c: [['Claro', 0.52, 0], ['{', 0.31, 1], ['Aquí', 0.12, 0], ['[', 0.05, 0]] },
  { hecho: '{', regla: 'Toca la clave "nombre"', c: [['"nombre"', 0.71, 1], ['"persona"', 0.17, 0], ['nombre', 0.08, 0], ['}', 0.04, 0]] },
  { hecho: '{"nombre"', regla: 'Tras una clave van dos puntos', c: [[':', 0.95, 1], ['=', 0.03, 0], [',', 0.02, 0]] },
  { hecho: '{"nombre":', regla: 'El valor es un texto', c: [['"Ana"', 0.83, 1], ['Ana', 0.11, 0], ['"Eva"', 0.04, 1], ['null', 0.02, 0]] },
  { hecho: '{"nombre":"Ana"', regla: 'Falta la clave "edad"', c: [[',"edad":', 0.64, 1], ['}', 0.29, 0], ['.', 0.07, 0]] },
  { hecho: '{"nombre":"Ana","edad":', regla: 'El valor es un número', c: [['"34"', 0.46, 0], ['34', 0.41, 1], ['treinta', 0.1, 0], ['43', 0.03, 1]] },
  { hecho: '{"nombre":"Ana","edad":34', regla: 'Están todas las claves: hay que cerrar', c: [['}', 0.77, 1], [' años', 0.2, 0], [',', 0.03, 0]] },
];
TURNOS.forEach((t) => { const s = t.c.reduce((a, [, p, ok]) => a + p * ok, 0); t.q = t.c.map(([, p, ok]) => (ok ? p / s : 0)); t.gana = t.q.indexOf(Math.max(...t.q)); });
const FIN = '{"nombre":"Ana","edad":34}';

export default {
  titulo: 'Salida estructurada',
  entradilla: 'Cómo se obliga a un modelo a escribir un JSON que tu programa pueda leer siempre.',
  descripcion: 'Antes de cada elección del modelo, un esquema tacha las fichas que romperían el formato. El modelo elige entre las que quedan y el JSON se completa ficha a ficha.',
  pasos: [
    { titulo: 'Pedirlo por favor no basta', dur: 2.4, texto: 'Le pedimos a un modelo los datos de una persona en JSON. Su ficha favorita para empezar es «Claro», de «Claro, aquí tienes…». La frase es amable, pero el programa que espera un JSON fallará.' },
    { titulo: 'El esquema dice qué puede venir', dur: 2.2, texto: 'El esquema exige un nombre de tipo texto y una edad de tipo número. De él se saca, para cada punto de la escritura, la lista de fichas que no rompen el formato.' },
    { titulo: 'Se tachan las que no valen', dur: 2.4, texto: 'Antes de elegir, la probabilidad de las fichas prohibidas se pone a cero y el resto se reparte el 100 %. El modelo es el mismo: solo se le han quitado opciones.' },
    { titulo: 'Se repite con cada ficha', dur: 9, texto: 'Las reglas cambian según lo que ya hay escrito. Mira la edad: el modelo prefería "34" entre comillas, que sería un texto, y el filtro le hace escribir el número.' },
    { titulo: 'Forma garantizada, contenido no', dur: 2, texto: 'El resultado siempre cumple el esquema, salvo que se corte por longitud. Pero que la edad sea un número no significa que sea la correcta: los datos hay que comprobarlos igual.' },
  ],
  alto: (W) => (W < 560 ? 430 : 350),
  dibujar(g, { W, H, f }) {
    const est = W < 560, n = TURNOS.length, av = f(3) * (n - 1), k = f(3) >= 1 ? n - 1 : f(3) > 0 ? 1 + Math.min(n - 2, Math.floor(av)) : 0, loc = f(3) >= 1 ? 1 : f(3) > 0 ? av - (k - 1) : 0;
    const t = TURNOS[k], filtro = f(3) > 0 ? tramo(loc, 0.15, 0.45) : tramo(f(2), 0, 0.5), elige = f(3) > 0 ? tramo(loc, 0.6, 0.75) : tramo(f(2), 0.6, 0.9), fin = f(4);
    // Lo escrito
    const tam = est ? 14 : 20, wT = W - 8;
    g.texto('Lo escrito hasta ahora', 4, 12, { tam: 13, color: 'suave' });
    g.caja(4, 26, wT, 46, { relleno: 'panel', color: fin > 0 ? 'd5' : 'lineaFuerte', grosor: 2 });
    const hecho = fin > 0 || (k === n - 1 && loc >= 0.9) ? FIN : t.hecho + (elige >= 1 ? t.c[t.gana][0] : '');
    g.texto(hecho, 16, 49, { mono: true, tam });
    if (hecho !== FIN) g.caja(18 + g.ancho(hecho, { mono: true, tam }), 38, 2.5, 22, { relleno: 'tinta', radio: 1 });
    // Esquema
    const pe = tramo(f(1), 0, 0.6), xe = est ? 4 : W * 0.6, ye = est ? 300 : 100, we = est ? W - 8 : W * 0.4 - 4;
    if (pe > 0) {
      g.texto('Esquema', xe, ye, { tam: 13, color: 'suave', alfa: pe });
      const puestas = [hecho.includes('"nombre"'), hecho.includes('"edad"')];
      [['nombre', 'texto'], ['edad', 'número']].forEach(([a, b], i) => {
        const y = ye + 28 + i * 34;
        g.caja(xe, y - 14, we, 28, { relleno: 'panel', color: 'd4', grosor: 1.5, alfa: pe });
        g.texto(a, xe + 12, y, { peso: 600, alfa: pe }); g.texto(b, xe + we - (puestas[i] ? 36 : 12), y, { alin: 'right', color: 'suave', alfa: pe });
        if (puestas[i]) g.camino([[xe + we - 24, y], [xe + we - 19, y + 5], [xe + we - 10, y - 6]], { color: 'bien', grosor: 3 });
      });
      if (fin === 0) g.parrafo(t.regla, xe, ye + 102, we, { tam: 15, peso: 600, alfa: pe });
    }
    // Candidatas
    const wB = est ? W - 8 : W * 0.55 - 10, xN = 4, wN = est ? 90 : 104, a0 = 1 - tramo(fin, 0, 0.3);
    if (a0 > 0) {
      g.texto('Fichas que propone el modelo', 4, 100, { tam: 13, color: 'suave', alfa: a0 });
      t.c.forEach(([s, p, ok], i) => {
        const y = 130 + i * 38, a = (k === 0 ? turno(f(0), i, 4) : 1) * a0 * (ok ? 1 : 1 - 0.55 * filtro), q = p + (t.q[i] - p) * filtro, gana = i === t.gana ? elige : 0;
        g.ficha(s.trim(), xN, y - 14, wN, 28, { mono: true, tam: 14, alfa: a, relleno: gana > 0.5 ? 'marcador' : 'panel', tinta: gana > 0.5 ? 'marcadorTinta' : 'tinta', color: ok || !filtro ? 'lineaFuerte' : 'mal' });
        if (!ok && filtro > 0) g.linea(xN + 4, y, xN + 4 + (wN - 8) * filtro, y, { color: 'mal', grosor: 2.5, alfa: a0 });
        const L = (wB - wN - 66) * q;
        g.caja(xN + wN + 10, y - 8, L, 16, { relleno: 'd2', radio: 3, alfa: a });
        g.texto(`${num(100 * q, 0)} %`, xN + wN + 18 + L, y, { tam: 14, peso: 600, alfa: a });
      });
    }
    if (fin > 0) {
      const a = tramo(fin, 0.3, 0.8);
      g.texto('Formato: siempre válido', 4, 130, { tam: 17, peso: 600, alfa: a }); g.parrafo('¿Tiene Ana 34 años? El filtro no lo sabe.', 4, 160, wB, { tam: 16, color: 'suave', alfa: a, interlinea: 22 });
    }
  },
};
