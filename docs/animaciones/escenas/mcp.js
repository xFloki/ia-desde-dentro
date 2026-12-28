import { tramo, turno } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

// Mensajes según la especificación de MCP del 28 de julio de 2026 (sin sesión ni saludo inicial).
const APPS = ['Editor', 'Chat', 'Terminal'], SERV = ['Correo', 'Archivos', 'Calendario', 'Base de datos'];
const MSG = [
  { a: 0, b: 1, s: 'tools/list', nota: '¿Qué sabes hacer?', paso: 2, t: [0, 0.45] },
  { a: 1, b: 0, s: 'buscar_eventos(dia)', nota: 'Nombre, para qué y datos', paso: 2, t: [0.5, 0.95] },
  { a: 0, b: 1, s: 'tools/call', nota: 'buscar_eventos, dia: "lunes"', paso: 3, t: [0.45, 0.95] },
  { a: 1, b: 0, s: 'resultType: "complete"', nota: '«Dentista a las 10:00»', paso: 4, t: [0.1, 0.6] },
];

export default {
  titulo: 'MCP',
  entradilla: 'Un enchufe común para conectar aplicaciones de IA con herramientas y datos.',
  descripcion: 'Primero, tres aplicaciones y cuatro servicios se conectan todos con todos. Con MCP cada uno habla un solo protocolo. Después se ve el intercambio de mensajes para usar una herramienta.',
  pasos: [
    { titulo: 'Sin un acuerdo, todos contra todos', dur: 3, texto: 'Tres aplicaciones y cuatro servicios necesitan 12 integraciones distintas. Cada aplicación nueva suma otras cuatro.' },
    { titulo: 'Con un protocolo común basta una pieza por lado', dur: 2.8, texto: 'Cada aplicación aprende a hablar MCP una vez y cada servicio ofrece un servidor MCP. Son 7 piezas en vez de 12, y cualquiera sirve con cualquiera.' },
    { titulo: 'La aplicación pregunta qué hay', dur: 3.4, texto: 'Con tools/list, el servidor devuelve sus herramientas con nombre, descripción y formato de los datos. Esa lista se pone en el contexto del modelo.' },
    { titulo: 'El modelo elige y la aplicación llama', dur: 3.2, texto: 'Ante «¿qué tengo el lunes?», el modelo pide buscar_eventos. El modelo no habla con el servidor: es la aplicación quien decide si lo permite y envía tools/call.' },
    { titulo: 'El resultado vuelve al modelo', dur: 2.8, texto: 'El servidor ejecuta y contesta. La aplicación añade el resultado al contexto y el modelo redacta la respuesta. Es el mismo bucle de un agente, con mensajes estándar.' },
    { titulo: 'Cada petición se explica sola', dur: 2.4, texto: 'Desde la versión de julio de 2026 no hay saludo inicial ni sesión. Cada petición lleva su versión y sus capacidades, así que puede atenderla cualquier copia del servidor.' },
  ],
  alto: (W) => (W < 560 ? 430 : 412),
  dibujar(g, { W, H, f }) {
    const est = W < 560, sale = 1 - tramo(f(2), 0, 0.15);
    if (sale > 0) {
      const w = est ? 92 : 130, xs = W - w - 4, ya = (i) => 60 + i * 100, yb = (i) => 30 + i * 80, q = tramo(f(1), 0, 0.5), q2 = tramo(f(1), 0.4, 1), xm = W / 2, ym = 180;
      APPS.forEach((_, i) => SERV.forEach((_, j) => g.enlace(4 + w, ya(i) + 20, xs, yb(j) + 20, { color: 'mal', grosor: 2, alfa: 0.75 * (1 - q) * sale, p: turno(f(0), i * 4 + j, 12), punta: 'butt' })));
      if (q2 > 0) {
        APPS.forEach((_, i) => g.enlace(4 + w, ya(i) + 20, xm - 32, ym, { color: 'd5', grosor: 3, alfa: sale, p: q2 }));
        SERV.forEach((_, j) => g.enlace(xm + 32, ym, xs, yb(j) + 20, { color: 'd5', grosor: 3, alfa: sale, p: q2 }));
        nodo(g, 'MCP', xm - 32, ym - 24, 64, 48, { activo: 1, alfa: q2 * sale, tam: 18 });
      }
      APPS.forEach((s, i) => nodo(g, s, 4, ya(i), w, 40, { color: 'd2', alfa: sale, tam: est ? 14 : 16 }));
      SERV.forEach((s, j) => nodo(g, s, xs, yb(j), w, 40, { color: 'd3', alfa: sale, tam: est ? 14 : 16 }));
      g.texto(q > 0.5 ? '7 piezas' : `${Math.round(12 * tramo(f(0), 0, 1))} integraciones`, xm, H - 16, { alin: 'center', peso: 600, tam: 17, alfa: sale });
    }
    const e = tramo(f(2), 0.12, 0.25);
    if (e > 0) {
      const w = est ? 104 : 170, X = [est ? 4 + w / 2 : W * 0.2, est ? W - 4 - w / 2 : W * 0.8], y0 = 4, f5 = f(5), yM = (i) => 92 + i * 62 + (i > 1 ? 50 : 0);
      X.forEach((x) => g.linea(x, y0 + 44, x, H - 6, { color: 'lineaFuerte', grosor: 2, raya: [5, 6], alfa: e }));
      if (f5 > 0) [2, 1].forEach((k) => g.caja(X[1] - w / 2 + k * 6 * (est ? -1 : 1), y0 + k * 6, w, 44, { relleno: 'panel', color: 'd3', grosor: 2, alfa: tramo(f5, 0.1, 0.5) }));
      nodo(g, est ? 'Aplicación' : 'Aplicación con modelo', X[0] - w / 2, y0, w, 44, { color: 'd2', alfa: e }); nodo(g, est ? 'Servidor' : 'Servidor de calendario', X[1] - w / 2, y0, w, 44, { color: 'd3', alfa: e });
      MSG.forEach((m, i) => {
        const p = tramo(m.paso === 2 ? 0.2 + 0 + (f(2) - 0.2) : f(m.paso), 0.2 * (m.paso === 2) + m.t[0] * (m.paso === 2 ? 0.8 : 1), 0.2 * (m.paso === 2) + m.t[1] * (m.paso === 2 ? 0.8 : 1)), y = yM(i), a = m.a ? -1 : 1;
        if (p <= 0) return;
        g.flecha(X[m.a] + a * 4, y, X[m.b] - a * 5, y, { color: m.a ? 'd3' : 'd2', grosor: 3, p, punzon: 11 });
        const mx = W / 2, al = tramo(p, 0.3, 0.8), tm = est ? 12 : 14;
        g.texto(m.s, mx, y - 14, { alin: 'center', mono: true, tam: tm, peso: 600, alfa: al, halo: true });
        g.texto(m.nota, mx, y + 16, { alin: 'center', tam: est ? 12 : 14, color: 'suave', alfa: al, halo: true });
      });
      const pm = tramo(f(3), 0, 0.35);
      if (pm > 0) { const y = yM(1) + 34; g.caja(est ? 4 : X[0] - 110, y, est ? W * 0.72 : 220, 38, { relleno: 'marcador', color: 'marcadorTinta', alfa: pm }); g.texto('El modelo elige herramienta', (est ? 4 : X[0] - 110) + (est ? W * 0.36 : 110), y + 19, { alin: 'center', tam: 14, peso: 600, color: 'marcadorTinta', alfa: pm }); }
      if (f5 > 0) { const a = tramo(f5, 0.4, 0.9), y = H - 34; g.caja(W / 2 - Math.min(W - 8, 420) / 2, y - 15, Math.min(W - 8, 420), 30, { relleno: 'panel', color: 'd4', grosor: 2, alfa: a }); g.texto('_meta: versión 2026-07-28, capacidades', W / 2, y, { alin: 'center', mono: true, tam: est ? 11.5 : 14, alfa: a }); }
    }
  },
};
