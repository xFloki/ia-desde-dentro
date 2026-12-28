import { tramo, limitar } from '../nucleo/lienzo.js';
import { mensajes, nodo, lerpXY } from '../nucleo/piezas.js';

const LOG = [
  { de: 'Persona', texto: 'Tengo una reunión en Sevilla a las 13:00. ¿Llego si salgo de Córdoba a las 11:15?', color: 'd1' },
  { de: 'Modelo pide una herramienta', texto: 'ruta("Córdoba", "Sevilla")', color: 'd2', mono: true },
  { de: 'Resultado de la herramienta', texto: '142 km, 1 h 30 min', color: 'd3', mono: true },
  { de: 'Modelo pide una herramienta', texto: 'trafico("A-4", "11:15")', color: 'd2', mono: true },
  { de: 'Resultado de la herramienta', texto: 'Obras: +25 min', color: 'd3', mono: true },
  { de: 'Modelo responde', texto: 'No: llegarías hacia las 13:10. Sal antes de las 11:00.', color: 'd5' },
];
// Qué parte del bucle está activa en cada paso: 0 contexto, 1 modelo, 2 herramienta, 3 respuesta
const PASOS = [[0], [0, 1], [1, 2, 0], [0, 1, 2, 0], [0, 1, 3]];

export default {
  titulo: 'El bucle de un agente',
  entradilla: 'Un agente es un modelo que puede usar herramientas y mirar qué ha pasado antes de seguir.',
  descripcion: 'Un modelo lee el contexto, pide una herramienta, el programa la ejecuta y el resultado vuelve al contexto. El bucle se repite hasta que el modelo responde.',
  pasos: [
    { titulo: 'Todo empieza en el contexto', dur: 1.8, texto: 'El contexto es el texto que verá el modelo: instrucciones, lista de herramientas disponibles y petición. El modelo no recuerda nada que no esté ahí.' },
    { titulo: 'El modelo decide', dur: 2.4, texto: 'No sabe cuánto se tarda, así que en vez de inventarlo escribe una petición: el nombre de una herramienta y sus datos. Todavía no ha pasado nada en el mundo real, solo hay texto.' },
    { titulo: 'Tu programa ejecuta', dur: 2.8, texto: 'Quien llama a la herramienta es tu programa, no el modelo. Aquí es donde se comprueban los permisos y los datos. El resultado se añade al contexto.' },
    { titulo: 'Otra vuelta', dur: 3.6, texto: 'El modelo vuelve a leerlo todo, ahora con el dato nuevo, y decide comprobar el tráfico. Nadie había programado ese segundo paso: ha salido de lo que ha visto en el primero.' },
    { titulo: 'Hasta que ya puede contestar', dur: 2.8, texto: 'Cuando no pide más herramientas, el bucle acaba. Cada vuelta alarga el contexto y cuesta dinero, y un error puede arrastrarse, así que siempre se pone un límite de vueltas. La conversación está escrita de antemano.' },
  ],
  alto: (W) => (W < 560 ? 690 : 480),
  dibujar(g, { W, f, T }) {
    const est = W < 560, L = est ? W : W * 0.42, bw = est ? 104 : 120, bh = 48;
    const y0 = est ? 6 : 60, dy = est ? 88 : 130;
    const C = [[est ? 4 : 8, y0], [L - bw - (est ? 4 : 8), y0], [L - bw - (est ? 4 : 8), y0 + dy], [est ? 4 : 8, y0 + dy]];
    const cen = C.map(([x, y]) => [x + bw / 2, y + bh / 2]);
    const k = Math.min(4, Math.max(0, Math.ceil(T) - 1)), p = f(k), ruta = PASOS[k], s = tramo(p, 0, 0.95) * (ruta.length - 1), i = Math.min(ruta.length - 1, Math.floor(s + 1e-6)), q = s - i;
    const borde = (a, b) => { // de borde a borde de las cajas
      const [x1, y1] = cen[a], [x2, y2] = cen[b], dx = x2 - x1, dyy = y2 - y1, t = Math.min(Math.abs(dx) ? (bw / 2 + 5) / Math.abs(dx) : 9, Math.abs(dyy) ? (bh / 2 + 5) / Math.abs(dyy) : 9);
      return [x1 + dx * t, y1 + dyy * t, x2 - dx * t, y2 - dyy * t];
    };
    const arcos = [[0, 1], [1, 2], [2, 0], [1, 3]];
    arcos.forEach(([a, b]) => {
      let [x1, y1, x2, y2] = borde(a, b);
      if (a === 1 && b === 3) { y1 += 0; }
      const usado = ruta.some((r, j) => r === a && ruta[j + 1] === b && s > j);
      if (a === 1 && b === 3 && k < 4) return;
      if (a === 2 && b === 0 && k === 4) return;
      g.flecha(x1, y1, x2, y2, { color: usado ? 'tinta' : 'lineaFuerte', grosor: usado ? 3 : 2, punzon: 10 });
    });
    const activo = (n) => (ruta[i] === n && q < 0.5 ? 1 - tramo(q, 0, 0.4) : ruta[i + 1] === n && q >= 0.5 ? tramo(q, 0.6, 1) : 0);
    ['Contexto', 'Modelo', 'Herramienta', 'Respuesta'].forEach((s2, n) => nodo(g, s2, ...C[n], bw, bh, { color: ['d1', 'd2', 'd3', 'd5'][n], activo: activo(n), alfa: n === 3 && k < 4 ? 0.45 : 1 }));
    if (q > 0.05 && q < 0.95) { const [x1, y1, x2, y2] = borde(ruta[i], ruta[i + 1]); g.circulo(...lerpXY([x1, y1], [x2, y2], tramo(q, 0.1, 0.9)), 8, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2 }); }
    // Registro
    const ap = [f(0) * 2, f(1) * 2 - 1, f(2) * 2 - 1, limitar(f(3) * 3 - 1), f(3) * 4 - 3, f(4) * 2.4 - 1.4];
    const x = est ? 2 : L + 24, w = est ? W - 4 : W - x - 2, y = est ? y0 + dy + bh + 40 : 34;
    g.texto('Contexto que lee el modelo', x, y - 18, { tam: 13, color: 'suave' });
    mensajes(g, x, y, w, LOG.map((m, j) => ({ ...m, p: limitar(ap[j]) })), { hueco: 7 });
    const n = ap.filter((a) => a >= 1).length, vueltas = Math.min(2, Math.max(0, Math.floor((n - 1) / 2)));
    if (!est) { g.texto(`Vueltas: ${vueltas}`, C[0][0], y0 + dy + bh + 60, { peso: 600 }); g.texto(`Mensajes en el contexto: ${n}`, C[0][0], y0 + dy + bh + 84, { color: 'suave' }); }
  },
};
