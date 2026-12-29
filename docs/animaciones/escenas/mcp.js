import { tramo, turno, mezcla } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

// Mensajes según la especificación de MCP del 28 de julio de 2026 (sin sesión ni saludo inicial). Los resultados están escritos a mano.
const APPS = ['Editor', 'Chat', 'Terminal'];
const SERV = [
  { n: 'Correo', tool: 'leer_correos', arg: 'de', val: '"Luis"', q: '¿Qué me ha escrito Luis?', res: '«Cenamos el viernes»', r: 'Luis te propone cenar el viernes.', para: 'Leer los mensajes de una persona.' },
  { n: 'Archivos', tool: 'leer_archivo', arg: 'ruta', val: '"notas.txt"', q: '¿Qué dice notas.txt?', res: '«Comprar pan»', r: 'La nota dice que compres pan.', para: 'Leer un archivo del disco.' },
  { n: 'Calendario', tool: 'buscar_eventos', arg: 'dia', val: '"lunes"', q: '¿Qué tengo el lunes?', res: '«Dentista a las 10:00»', r: 'El lunes tienes dentista a las 10:00.', para: 'Buscar los eventos de un día.' },
  { n: 'Base de datos', tool: 'contar', arg: 'tabla', val: '"pedidos"', q: '¿Cuántos pedidos hay?', res: '«128»', r: 'Hay 128 pedidos.', para: 'Contar las filas de una tabla.' },
];
const cambia = (i) => (a) => { const b = a.map((x, j) => (j === i ? !x : x)); return b.some(Boolean) ? b : a; }; // siempre queda uno
const cuenta = (a) => a.filter(Boolean).length, pl = (n, s) => `${['cero', n && s === 'aplicación' ? 'una' : 'un', 'dos', 'tres', 'cuatro'][n]} ${n === 1 ? s : s === 'aplicación' ? 'aplicaciones' : `${s}s`}`, may = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  titulo: 'MCP',
  entradilla: 'Un enchufe común para conectar aplicaciones de IA con herramientas y datos.',
  descripcion: 'Primero, tres aplicaciones y cuatro servicios se conectan todos con todos. Con MCP cada uno habla un solo protocolo. Después se ve el intercambio de mensajes para usar una herramienta.',
  controles: [{ id: 'q', etiqueta: 'Pregunta de la persona', tipo: 'opciones', valor: '2', opciones: [2, 0, 1, 3].map((i) => [String(i), SERV[i].q]) },
    { id: 'apps', tipo: 'libre', valor: [true, true, true] }, { id: 'servs', tipo: 'libre', valor: [true, true, true, true] }, { id: 'deja', tipo: 'libre', valor: true }],
  reto: { texto: 'Quita aplicaciones o servicios hasta que hagan falta las mismas piezas con MCP que sin él.', bien: 'Dos por dos y dos más dos son 4. A partir de ahí el producto crece mucho más deprisa que la suma, y por eso compensa el protocolo común.', solucion: { apps: [true, true, false], servs: [true, true, false, false] }, paso: 2, logrado: (v, d) => d.N * d.M === d.N + d.M },
  preparar({ q, apps, servs, deja }) {
    const s = SERV[q], hay = servs[q];
    return { q: +q, s, ante: `¿${s.q[1].toLowerCase()}${s.q.slice(2)}`, hay, deja, llama: hay && deja, N: cuenta(apps), M: cuenta(servs), fin: !hay ? 'No puedo saberlo: no tengo ninguna herramienta para eso.' : !deja ? 'No he podido consultarlo: la aplicación no lo permite.' : s.r };
  },
  pasos: (v, { N, M, s, hay, deja, llama, ante }) => [
    { titulo: 'Sin un acuerdo, todos contra todos', dur: 3, texto: `${may(pl(N, 'aplicación'))} y ${pl(M, 'servicio')} ${N * M > 1 ? `necesitan ${N * M} integraciones distintas` : 'necesitan 1 integración'}. Cada aplicación nueva ${M > 1 ? `suma otras ${['', '', 'dos', 'tres', 'cuatro'][M]}` : 'suma otra'}.`, pista: 'Toca una aplicación o un servicio para quitarlo o ponerlo.' },
    { titulo: 'Con un protocolo común basta una pieza por lado', dur: 2.8, texto: `Cada aplicación aprende a hablar MCP una vez y cada servicio ofrece un servidor MCP. Son ${N + M} piezas ${N + M < N * M ? `en vez de ${N * M}, y cualquiera sirve con cualquiera.` : N + M === N * M ? 'con MCP y las mismas sin él. En cuanto haya más de un lado o del otro, saldrá ganando.' : `frente a ${N * M} sin MCP. Con tan pocos no se ahorra nada: la ventaja llega al crecer.`}`, pista: 'Toca para quitar o poner y compara las dos cuentas.' },
    { titulo: 'La aplicación pregunta qué hay', dur: 3.4, texto: 'Con tools/list, el servidor devuelve sus herramientas con nombre, descripción y formato de los datos. Esa lista se pone en el contexto del modelo.', pista: 'Toca un servidor para desconectarlo y mira qué herramienta falta.' },
    { titulo: 'El modelo elige y la aplicación llama', dur: 3.2, texto: !hay ? `Ante «${ante}», el modelo no encuentra ninguna herramienta que le sirva, porque ese servidor no está conectado. No se envía ninguna llamada.` : `Ante «${ante}», el modelo pide ${s.tool}. El modelo no habla con el servidor: es la aplicación quien decide si lo permite${deja ? ' y envía tools/call' : ', y esta vez no lo hace'}.`, pista: 'Toca el permiso, la pregunta o los servidores.' },
    { titulo: llama ? 'El resultado vuelve al modelo' : 'Sin llamada no hay resultado', dur: 2.8, texto: llama ? 'El servidor ejecuta y contesta. La aplicación añade el resultado al contexto y el modelo redacta la respuesta. Es el mismo bucle de un agente, con mensajes estándar.' : `El servidor no llega a enterarse de nada. ${hay ? 'La aplicación le dice al modelo que no tiene permiso' : 'El modelo solo conoce las herramientas de su contexto'}, así que lo coherente es reconocer que no lo sabe. Aquí la respuesta está escrita a mano.` },
    { titulo: 'Cada petición se explica sola', dur: 2.4, texto: 'Desde la versión de julio de 2026 no hay saludo inicial ni sesión. Cada petición lleva su versión y sus capacidades, así que puede atenderla cualquier copia del servidor.' },
  ],
  alto: (W) => (W < 560 ? 590 : 424),
  dibujar(g, { W, H, f, v, d }) {
    const est = W < 560, sale = 1 - tramo(f(2), 0, 0.15);
    if (sale > 0) {
      const w = est ? 98 : 150, xs = W - w - 4, ya = (i) => 52 + i * 106, yb = (i) => 14 + i * 86, h = 46, q = tramo(f(1), 0, 0.5), q2 = tramo(f(1), 0.4, 1), xm = W / 2, ym = ya(1) + h / 2, on = (x) => (x ? 1 : 0.4);
      let c = 0;
      APPS.forEach((_, i) => SERV.forEach((_, j) => { if (v.apps[i] && v.servs[j]) g.enlace(4 + w, ya(i) + h / 2, xs, yb(j) + h / 2, { color: 'mal', grosor: 2.5, alfa: 0.75 * (1 - q) * sale, p: turno(f(0), c++, d.N * d.M), punta: 'butt' }); }));
      if (q2 > 0) {
        APPS.forEach((_, i) => v.apps[i] && g.enlace(4 + w, ya(i) + h / 2, xm - 32, ym, { color: 'd5', grosor: 3.5, alfa: sale, p: q2 }));
        SERV.forEach((_, j) => v.servs[j] && g.enlace(xm + 32, ym, xs, yb(j) + h / 2, { color: 'd5', grosor: 3.5, alfa: sale, p: q2 }));
        nodo(g, 'MCP', xm - 32, ym - 26, 64, 52, { activo: 1, alfa: q2 * sale, tam: 18 });
      }
      const pieza = (s, x, y, esta, color, id, i, que) => {
        if (esta) nodo(g, s, x, y, w, h, { color, alfa: sale, tam: est ? 14 : 16 });
        else { g.caja(x, y, w, h, { color: 'lineaFuerte', raya: [4, 5], alfa: sale }); g.texto(s, x + w / 2, y + h / 2, { alin: 'center', tam: est ? 14 : 16, color: 'suave', alfa: sale * 0.8 }); }
        if (sale === 1 && f(0) === 1) g.zona(x, y, w, h, id, cambia(i), { etiqueta: `${que} ${s}: ${esta ? 'puesta. Toca para quitarla' : 'quitada. Toca para ponerla'}`, puesto: esta });
      };
      APPS.forEach((s, i) => pieza(s, 4, ya(i), v.apps[i], 'd2', 'apps', i, 'Aplicación')); SERV.forEach((s, j) => pieza(s.n, xs, yb(j), v.servs[j], 'd3', 'servs', j, 'Conexión con'));
      const yt = est ? H - 206 : H - 22, izq = est ? W / 2 : W * 0.3, P = d.N * d.M;
      g.texto(`Sin MCP: ${d.N} × ${d.M} = ${Math.round(P * tramo(f(0), 0, 1))}`, mezcla(xm, est ? xm : izq, q), yt, { alin: 'center', peso: 600, tam: 17, color: q > 0.5 ? 'mal' : 'tinta', alfa: sale });
      g.texto(`Con MCP: ${d.N} + ${d.M} = ${d.N + d.M}`, est ? xm : W * 0.7, yt + (est ? 26 : 0), { alin: 'center', peso: 700, tam: 17, color: 'd5', alfa: sale * q2 });
    }
    const e = tramo(f(2), 0.1, 0.22);
    if (e <= 0) return;
    // La aplicación: pregunta, herramientas en el contexto, permiso y respuesta
    const pa = est ? W - 8 : 282, xi = 14, wi = pa - 20, act = (a) => a && f(2) === 1, tw = est ? (wi - 8) / 2 : wi, ty = (i) => (est ? 98 + (i >> 1) * 34 : 106 + i * 33), yP = est ? 172 : 246, yR = est ? 214 : 296, hA = est ? 268 : H - 8;
    g.caja(4, 4, pa, hA, { relleno: 'panel', color: 'd2', grosor: 2, alfa: e });
    g.texto('Aplicación con modelo', xi, 20, { tam: 14, peso: 700, alfa: e });
    g.caja(xi, 34, wi, 36, { relleno: 'd1', alfaRelleno: 0.12, color: 'd1', grosor: 1.5, alfa: e }); g.texto(d.s.q, xi + 10, 52, { peso: 600, alfa: e });
    if (act(1)) g.zona(xi, 34, wi, 36, 'q', (x) => String((+x + 1) % 4), { etiqueta: `Pregunta: ${d.s.q} Toca para cambiarla` });
    g.texto('Herramientas en el contexto', xi, est ? 85 : 92, { tam: 12.5, color: 'suave', alfa: e });
    const lista = (i, a, b) => tramo(f(2), 0.22 + i * 0.06 + a, 0.22 + i * 0.06 + b), elige = tramo(f(3), 0, 0.25), niega = !d.deja && d.hay ? tramo(f(3), 0.4, 0.6) : 0;
    SERV.forEach((s, i) => {
      const x = xi + (est ? (i % 2) * (tw + 8) : 0), y = ty(i), a = v.servs[i] ? lista(i, 0.45, 0.55) : 0, el = i === d.q && d.hay ? elige : 0;
      g.caja(x, y, tw, 28, { color: 'lineaFuerte', grosor: 1.25, raya: [3, 4], alfa: e * (1 - a) * 0.8 });
      g.caja(x, y, tw, 28, { relleno: 'fondo', color: 'd3', grosor: 1.5, alfa: a }); g.caja(x, y, tw, 28, { relleno: 'marcador', color: 'marcadorTinta', alfa: el * a });
      g.texto(est ? s.tool : `${s.tool}(${s.arg})`, x + 8, y + 14, { mono: true, tam: est ? 12 : 13, peso: 600, color: el > 0.5 ? 'marcadorTinta' : 'tinta', alfa: a });
      if (a === 1 && act(1)) g.nota(x, y, tw, 28, `${s.tool}(${s.arg}): ${s.para} El modelo solo ve esta descripción, no el servidor.`);
    });
    const p3 = tramo(f(3), 0, 0.2);
    if (p3 > 0) {
      g.caja(xi, yP, wi, 34, { relleno: d.deja ? 'bien' : 'mal', alfaRelleno: 0.12, color: d.deja ? 'bien' : 'mal', grosor: 2, alfa: p3 });
      g.texto('La aplicación', xi + 10, yP + 17, { tam: 13, alfa: p3 }); g.texto(d.deja ? 'lo permite' : 'no lo permite', xi + wi - 54, yP + 17, { alin: 'right', tam: 13, peso: 700, color: d.deja ? 'bien' : 'mal', alfa: p3 });
      g.caja(xi + wi - 44, yP + 8, 34, 18, { relleno: d.deja ? 'bien' : 'fondo', color: d.deja ? 'bien' : 'mal', radio: 9, alfa: p3 }); g.circulo(xi + wi - (d.deja ? 19 : 35), yP + 17, 6, { relleno: d.deja ? 'fondo' : 'mal', alfa: p3 });
      if (f(3) === 1) g.zona(xi, yP, wi, 34, 'deja', (x) => !x, { etiqueta: `Permiso de la aplicación: ${d.deja ? 'lo permite' : 'no lo permite'}. Toca para cambiarlo`, puesto: d.deja });
    }
    const pr = tramo(f(4), d.llama ? 0.6 : 0.1, 1);
    if (pr > 0) {
      const o = { tam: 14, peso: 600, alfa: pr, interlinea: 18 }, n = g.partir(d.fin, wi - 24, o).length;
      g.caja(xi, yR, wi, 16 + n * 18, { relleno: 'fondo', color: d.llama ? 'd5' : 'd4', grosor: 2, alfa: pr }); g.parrafo(d.fin, xi + 12, yR + 17, wi - 24, o);
      if (!est) g.texto('Respuesta escrita a mano', xi, yR + 32 + n * 18, { tam: 12, color: 'suave', alfa: pr });
    }
    // Servidores: un cable por servidor y los mensajes que viajan por él
    const wS = est ? 102 : 150, xS = W - wS - (est ? 12 : 16), x0 = est ? 12 : pa + 12, x1 = xS - 5, xm = (x0 + x1) / 2, yS = (i) => (est ? 312 : 50) + i * (est ? 74 : 104), hS = est ? 40 : 48, tm = est ? 12 : 13.5;
    if (est) { const u = SERV.reduce((m, _, i) => (v.servs[i] ? i : m), 0); g.linea(x0, 274, x0, yS(u), { color: 'lineaFuerte', grosor: 2, raya: [5, 6], alfa: e }); }
    SERV.forEach((s, i) => {
      const y = yS(i), esta = v.servs[i], mio = i === d.q, f5 = mio && esta ? tramo(f(5), 0.05, 0.4) : 0, resto = mio && d.llama ? 1 : 1 - 0.65 * p3;
      [2, 1].forEach((k) => g.caja(xS + k * 5, y - hS / 2 + k * 5, wS, hS, { relleno: 'panel', color: 'd3', grosor: 2, alfa: f5 }));
      if (esta) nodo(g, s.n, xS, y - hS / 2, wS, hS, { color: 'd3', alfa: e, tam: est ? 13 : 15, activo: mio && d.llama ? tramo(f(4), 0, 0.15) * (1 - tramo(f(4), 0.2, 0.4)) : 0 });
      else { g.caja(xS, y - hS / 2, wS, hS, { color: 'lineaFuerte', raya: [4, 5], alfa: e }); g.texto(s.n, xS + wS / 2, y, { alin: 'center', tam: est ? 13 : 15, color: 'suave', alfa: e * 0.8 }); g.texto('desconectado', xm, y, { alin: 'center', tam: 13, color: 'suave', alfa: e }); }
      if (act(1)) g.zona(xS, y - hS / 2, wS, hS, 'servs', cambia(i), { etiqueta: `Servidor ${s.n}: ${esta ? 'conectado. Toca para desconectarlo' : 'desconectado. Toca para conectarlo'}`, puesto: esta });
      if (!esta) return;
      const cable = (p, dy, ida, arriba, abajo, a = 1) => {
        if (p <= 0 || a <= 0) return;
        const yy = y + dy, [xa, xb] = ida ? [x0, x1] : [x1, x0];
        g.flecha(xa, yy, xb, yy, { color: ida ? 'd2' : 'd3', grosor: 3, p, punzon: 10, alfa: a });
        if (p < 1) g.circulo(mezcla(xa, xb, p), yy, 6, { relleno: 'marcador', color: 'marcadorTinta', grosor: 2, alfa: a });
        const al = tramo(p, 0.2, 0.7) * a; if (arriba) g.texto(arriba, xm, yy - 12, { alin: 'center', mono: true, tam: tm, peso: 600, alfa: al }); if (abajo) g.texto(abajo, xm, yy + 13, { alin: 'center', tam: est ? 12 : 13.5, mono: !!abajo.match(/^\w+\(/), peso: abajo.match(/^\w+\(/) ? 600 : 450, color: abajo.match(/^\w+\(/) ? 'tinta' : 'suave', alfa: al });
      };
      // En el cable del servidor elegido, cada paso sustituye los mensajes del anterior
      const va = mio && d.llama, o3 = va ? 1 - tramo(f(3), 0.3, 0.42) : 1;
      cable(lista(i, 0, 0.25), -6, true, 'tools/list', '', o3 * resto); cable(lista(i, 0.28, 0.53), 8, false, '', `${s.tool}(${s.arg})`, o3 * resto);
      if (va) {
        cable(tramo(f(3), 0.45, 0.95), -6, true, f(5) > 0 ? '' : 'tools/call', f(4) > 0 ? '' : `${s.tool}, ${s.arg}: ${s.val}`, 1);
        cable(tramo(f(4), 0.25, 0.6), 8, false, '', f(5) > 0 ? '' : est ? s.res : `resultType: "complete", ${s.res}`, 1);
      }
      if (mio && d.hay && !d.deja && niega > 0) { const x = x0 + 16; g.linea(x, y - 22 * niega, x, y + 22 * niega, { color: 'mal', grosor: 6 }); }
      const pm = mio ? tramo(f(5), 0.2, 0.7) : 0;
      if (pm > 0) { if (va) g.texto('tools/call con _meta', xm, y - 18, { alin: 'center', mono: true, tam: tm, peso: 600, alfa: pm }); if (va) g.texto(est ? 'versión y capacidades' : 'versión 2026-07-28 y capacidades', xm, y + 21, { alin: 'center', tam: est ? 12 : 13.5, color: 'd4', peso: 600, alfa: pm }); }
    });
    if (!d.llama && f(5) > 0) g.texto(W < 720 ? '_meta: versión y capacidades' : '_meta en cada petición: versión 2026-07-28 y capacidades', est ? W / 2 : (x0 + W) / 2, H - 12, { alin: 'center', tam: 13, peso: 600, color: 'd4', alfa: tramo(f(5), 0.2, 0.7) });
  },
};
