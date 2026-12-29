import { tramo, turno, mezcla } from '../nucleo/lienzo.js';
import { nodo } from '../nucleo/piezas.js';

// Mensajes según la especificación de MCP del 28 de julio de 2026 (sin sesión ni saludo inicial). Los resultados están escritos a mano.
const APPS = ['Editor', 'Chat', 'Terminal'];
const SERV = [
  { n: 'Email', tool: 'read_emails', arg: 'from', val: '"Luis"', q: 'What has Luis written to me?', res: '"Dinner on Friday"', r: 'Luis suggests having dinner on Friday.', para: 'Read one person\'s messages.' },
  { n: 'Files', tool: 'read_file', arg: 'path', val: '"notes.txt"', q: 'What does notes.txt say?', res: '"Buy bread"', r: 'The note says to buy bread.', para: 'Read a file from the disk.' },
  { n: 'Calendar', tool: 'find_events', arg: 'day', val: '"Monday"', q: 'What do I have on Monday?', res: '"Dentist at 10:00"', r: 'On Monday you have the dentist at 10:00.', para: 'Look up the events of a day.' },
  { n: 'Database', tool: 'count', arg: 'table', val: '"orders"', q: 'How many orders are there?', res: '"128"', r: 'There are 128 orders.', para: 'Count the rows of a table.' },
];
const cambia = (i) => (a) => { const b = a.map((x, j) => (j === i ? !x : x)); return b.some(Boolean) ? b : a; }; // siempre queda uno
const cuenta = (a) => a.filter(Boolean).length, pl = (n, s) => `${['no', 'one', 'two', 'three', 'four'][n]} ${n === 1 ? s : `${s}s`}`, may = (s) => s[0].toUpperCase() + s.slice(1);

export default {
  titulo: 'MCP',
  entradilla: 'A common plug for connecting AI applications with tools and data.',
  descripcion: 'First, three applications and four services all connect to one another. With MCP each one speaks a single protocol. Then you see the exchange of messages needed to use a tool.',
  controles: [{ id: 'q', etiqueta: 'The person\'s question', tipo: 'opciones', valor: '2', opciones: [2, 0, 1, 3].map((i) => [String(i), SERV[i].q]) },
    { id: 'apps', tipo: 'libre', valor: [true, true, true] }, { id: 'servs', tipo: 'libre', valor: [true, true, true, true] }, { id: 'deja', tipo: 'libre', valor: true }],
  reto: { texto: 'Remove applications or services until the same number of pieces is needed with MCP as without it.', bien: 'Two times two and two plus two are both 4. From there on the product grows much faster than the sum, and that is why the common protocol pays off.', solucion: { apps: [true, true, false], servs: [true, true, false, false] }, paso: 2, logrado: (v, d) => d.N * d.M === d.N + d.M },
  preparar({ q, apps, servs, deja }) {
    const s = SERV[q], hay = servs[q];
    return { q: +q, s, ante: `${s.q}`, hay, deja, llama: hay && deja, N: cuenta(apps), M: cuenta(servs), fin: !hay ? 'I can\'t know that: I have no tool for it.' : !deja ? 'I couldn\'t look it up: the application does not allow it.' : s.r };
  },
  pasos: (v, { N, M, s, hay, deja, llama, ante }) => [
    { titulo: 'Without an agreement, everyone with everyone', dur: 3, texto: `${may(pl(N, 'application'))} and ${pl(M, 'service')} ${N * M > 1 ? `need ${N * M} different integrations` : 'need 1 integration'}. Each new application ${M > 1 ? `adds another ${['', '', 'two', 'three', 'four'][M]}` : 'adds another one'}.`, pista: 'Tap an application or a service to remove it or put it back.' },
    { titulo: 'With a common protocol one piece per side is enough', dur: 2.8, texto: `Each application learns to speak MCP once and each service offers an MCP server. That is ${N + M} pieces ${N + M < N * M ? `instead of ${N * M}, and any of them works with any other.` : N + M === N * M ? 'with MCP and the same number without it. As soon as there are more on either side, it will come out ahead.' : `against ${N * M} without MCP. With so few nothing is saved: the advantage comes with growth.`}`, pista: 'Tap to remove or add and compare the two counts.' },
    { titulo: 'The application asks what there is', dur: 3.4, texto: 'With tools/list, the server returns its tools with name, description and data format. That list is put into the model\'s context.', pista: 'Tap a server to disconnect it and see which tool is missing.' },
    { titulo: 'The model chooses and the application calls', dur: 3.2, texto: !hay ? `Faced with "${ante}", the model finds no tool that is any use, because that server is not connected. No call is sent.` : `Faced with "${ante}", the model asks for ${s.tool}. The model does not talk to the server: it is the application that decides whether to allow it${deja ? ' and sends tools/call' : ', and this time it does not'}.`, pista: 'Tap the permission, the question or the servers.' },
    { titulo: llama ? 'The result goes back to the model' : 'Without a call there is no result', dur: 2.8, texto: llama ? 'The server runs it and replies. The application adds the result to the context and the model writes the answer. It is the same loop as an agent, with standard messages.' : `The server never finds out about anything. ${hay ? 'The application tells the model that it does not have permission' : 'The model only knows the tools in its context'}, so the sensible thing is to admit that it does not know. Here the answer is written by hand.` },
    { titulo: 'Each request explains itself', dur: 2.4, texto: 'Since the July 2026 version there is no initial greeting and no session. Each request carries its version and its capabilities, so any copy of the server can handle it.' },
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
        if (sale === 1 && f(0) === 1) g.zona(x, y, w, h, id, cambia(i), { etiqueta: `${que} ${s}: ${esta ? 'in place. Tap to remove it' : 'removed. Tap to put it back'}`, puesto: esta });
      };
      APPS.forEach((s, i) => pieza(s, 4, ya(i), v.apps[i], 'd2', 'apps', i, 'Application')); SERV.forEach((s, j) => pieza(s.n, xs, yb(j), v.servs[j], 'd3', 'servs', j, 'Connection to'));
      const yt = est ? H - 206 : H - 22, izq = est ? W / 2 : W * 0.3, P = d.N * d.M;
      g.texto(`Without MCP: ${d.N} × ${d.M} = ${Math.round(P * tramo(f(0), 0, 1))}`, mezcla(xm, est ? xm : izq, q), yt, { alin: 'center', peso: 600, tam: 17, color: q > 0.5 ? 'mal' : 'tinta', alfa: sale });
      g.texto(`With MCP: ${d.N} + ${d.M} = ${d.N + d.M}`, est ? xm : W * 0.7, yt + (est ? 26 : 0), { alin: 'center', peso: 700, tam: 17, color: 'd5', alfa: sale * q2 });
    }
    const e = tramo(f(2), 0.1, 0.22);
    if (e <= 0) return;
    // La aplicación: pregunta, herramientas en el contexto, permiso y respuesta
    const pa = est ? W - 8 : 282, xi = 14, wi = pa - 20, act = (a) => a && f(2) === 1, tw = est ? (wi - 8) / 2 : wi, ty = (i) => (est ? 98 + (i >> 1) * 34 : 106 + i * 33), yP = est ? 172 : 246, yR = est ? 214 : 296, hA = est ? 268 : H - 8;
    g.caja(4, 4, pa, hA, { relleno: 'panel', color: 'd2', grosor: 2, alfa: e });
    g.texto('Application with a model', xi, 20, { tam: 14, peso: 700, alfa: e });
    g.caja(xi, 34, wi, 36, { relleno: 'd1', alfaRelleno: 0.12, color: 'd1', grosor: 1.5, alfa: e }); g.texto(d.s.q, xi + 10, 52, { peso: 600, alfa: e });
    if (act(1)) g.zona(xi, 34, wi, 36, 'q', (x) => String((+x + 1) % 4), { etiqueta: `Question: ${d.s.q} Tap to change it` });
    g.texto('Tools in the context', xi, est ? 85 : 92, { tam: 12.5, color: 'suave', alfa: e });
    const lista = (i, a, b) => tramo(f(2), 0.22 + i * 0.06 + a, 0.22 + i * 0.06 + b), elige = tramo(f(3), 0, 0.25), niega = !d.deja && d.hay ? tramo(f(3), 0.4, 0.6) : 0;
    SERV.forEach((s, i) => {
      const x = xi + (est ? (i % 2) * (tw + 8) : 0), y = ty(i), a = v.servs[i] ? lista(i, 0.45, 0.55) : 0, el = i === d.q && d.hay ? elige : 0;
      g.caja(x, y, tw, 28, { color: 'lineaFuerte', grosor: 1.25, raya: [3, 4], alfa: e * (1 - a) * 0.8 });
      g.caja(x, y, tw, 28, { relleno: 'fondo', color: 'd3', grosor: 1.5, alfa: a }); g.caja(x, y, tw, 28, { relleno: 'marcador', color: 'marcadorTinta', alfa: el * a });
      g.texto(est ? s.tool : `${s.tool}(${s.arg})`, x + 8, y + 14, { mono: true, tam: est ? 12 : 13, peso: 600, color: el > 0.5 ? 'marcadorTinta' : 'tinta', alfa: a });
      if (a === 1 && act(1)) g.nota(x, y, tw, 28, `${s.tool}(${s.arg}): ${s.para} The model only sees this description, not the server.`);
    });
    const p3 = tramo(f(3), 0, 0.2);
    if (p3 > 0) {
      g.caja(xi, yP, wi, 34, { relleno: d.deja ? 'bien' : 'mal', alfaRelleno: 0.12, color: d.deja ? 'bien' : 'mal', grosor: 2, alfa: p3 });
      g.texto('The application', xi + 10, yP + 17, { tam: 13, alfa: p3 }); g.texto(d.deja ? 'allows it' : 'does not allow it', xi + wi - 54, yP + 17, { alin: 'right', tam: 13, peso: 700, color: d.deja ? 'bien' : 'mal', alfa: p3 });
      g.caja(xi + wi - 44, yP + 8, 34, 18, { relleno: d.deja ? 'bien' : 'fondo', color: d.deja ? 'bien' : 'mal', radio: 9, alfa: p3 }); g.circulo(xi + wi - (d.deja ? 19 : 35), yP + 17, 6, { relleno: d.deja ? 'fondo' : 'mal', alfa: p3 });
      if (f(3) === 1) g.zona(xi, yP, wi, 34, 'deja', (x) => !x, { etiqueta: `The application's permission: ${d.deja ? 'allows it' : 'does not allow it'}. Tap to change it`, puesto: d.deja });
    }
    const pr = tramo(f(4), d.llama ? 0.6 : 0.1, 1);
    if (pr > 0) {
      const o = { tam: 14, peso: 600, alfa: pr, interlinea: 18 }, n = g.partir(d.fin, wi - 24, o).length;
      g.caja(xi, yR, wi, 16 + n * 18, { relleno: 'fondo', color: d.llama ? 'd5' : 'd4', grosor: 2, alfa: pr }); g.parrafo(d.fin, xi + 12, yR + 17, wi - 24, o);
      if (!est) g.texto('Answer written by hand', xi, yR + 32 + n * 18, { tam: 12, color: 'suave', alfa: pr });
    }
    // Servidores: un cable por servidor y los mensajes que viajan por él
    const wS = est ? 102 : 150, xS = W - wS - (est ? 12 : 16), x0 = est ? 12 : pa + 12, x1 = xS - 5, xm = (x0 + x1) / 2, yS = (i) => (est ? 312 : 50) + i * (est ? 74 : 104), hS = est ? 40 : 48, tm = est ? 12 : 13.5;
    if (est) { const u = SERV.reduce((m, _, i) => (v.servs[i] ? i : m), 0); g.linea(x0, 274, x0, yS(u), { color: 'lineaFuerte', grosor: 2, raya: [5, 6], alfa: e }); }
    SERV.forEach((s, i) => {
      const y = yS(i), esta = v.servs[i], mio = i === d.q, f5 = mio && esta ? tramo(f(5), 0.05, 0.4) : 0, resto = mio && d.llama ? 1 : 1 - 0.65 * p3;
      [2, 1].forEach((k) => g.caja(xS + k * 5, y - hS / 2 + k * 5, wS, hS, { relleno: 'panel', color: 'd3', grosor: 2, alfa: f5 }));
      if (esta) nodo(g, s.n, xS, y - hS / 2, wS, hS, { color: 'd3', alfa: e, tam: est ? 13 : 15, activo: mio && d.llama ? tramo(f(4), 0, 0.15) * (1 - tramo(f(4), 0.2, 0.4)) : 0 });
      else { g.caja(xS, y - hS / 2, wS, hS, { color: 'lineaFuerte', raya: [4, 5], alfa: e }); g.texto(s.n, xS + wS / 2, y, { alin: 'center', tam: est ? 13 : 15, color: 'suave', alfa: e * 0.8 }); g.texto('disconnected', xm, y, { alin: 'center', tam: 13, color: 'suave', alfa: e }); }
      if (act(1)) g.zona(xS, y - hS / 2, wS, hS, 'servs', cambia(i), { etiqueta: `Server ${s.n}: ${esta ? 'connected. Tap to disconnect it' : 'disconnected. Tap to connect it'}`, puesto: esta });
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
      if (pm > 0) { if (va) g.texto('tools/call with _meta', xm, y - 18, { alin: 'center', mono: true, tam: tm, peso: 600, alfa: pm }); if (va) g.texto(est ? 'version and capabilities' : 'version 2026-07-28 and capabilities', xm, y + 21, { alin: 'center', tam: est ? 12 : 13.5, color: 'd4', peso: 600, alfa: pm }); }
    });
    if (!d.llama && f(5) > 0) g.texto(W < 720 ? '_meta: version and capabilities' : '_meta in every request: version 2026-07-28 and capabilities', est ? W / 2 : (x0 + W) / 2, H - 12, { alin: 'center', tam: 13, peso: 600, color: 'd4', alfa: tramo(f(5), 0.2, 0.7) });
  },
};
