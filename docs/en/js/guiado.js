// Proyectos guiados: a un lado escribes una función y, al otro, un escenario la ejecuta de verdad.
import { el } from "./web.js";
import { montarEditor, leerCodigo, resueltos, ejecutar } from "./editor.js";
import { parar, preparado } from "./python.js";
import { VISTAS, pizarra } from "./guiado-vistas.js";

const T = {
  escenario: "Lo que hace tu código", tuyo: "Con tu código", acabado: "Así quedará", quien: "Qué código se ejecuta",
  muestra: "Esto es lo que tendrás al terminar este paso. Pulsa para tocarlo.", arrancar: "Ponlo en marcha", cargando: "Preparando Python. La primera vez tarda unos segundos.",
  corriendo: "Calculando…", roto: f => `Tu código aún no llega hasta aquí. ${f}`, lento: "Tarda demasiado. ¿Hay un bucle que no termina?",
  siguiente: t => `Siguiente: ${t}`, final: "Ver mi proyecto terminado", hecho: "Hecho", jugar: "Jugar", otraPartida: "Jugar otra vez", pausa: "Pausa",
  arriba: "Arriba", abajo: "Abajo", izquierda: "Izquierda", derecha: "Derecha", borrar: "Borrar el dibujo", quitarFoto: "Volver a la de ejemplo",
  faltan: n => n === 1 ? "Te falta un paso. Si descargas ya el programa, ese lleva nuestra solución." : `Te faltan ${n} pasos. Si descargas ya el programa, esos llevan nuestra solución.`,
  tuyoEntero: "Todas las funciones que lleva las has escrito tú.", descargar: "Descargar mi programa", copiar: "Copiar el programa", copiado: "Copiado",
};
const taller = document.querySelector("[data-guiado]"), slug = taller.dataset.guiado, otro = document.documentElement.lang === "es" ? "" : "." + document.documentElement.lang;
const traer = async nombre => { const r = await fetch(new URL(`../../datos/guiados/${nombre}.json`, import.meta.url)); if (!r.ok) throw new Error(nombre); return r.json(); };
const [datos, muestras] = await Promise.all([traer(slug + otro), traer(`${slug}-muestra${otro}`)]);
const { pasos } = datos, clave = i => `guiados/${slug}/${pasos[i].id}`, hecho = i => !!resueltos()[clave(i)];
const quieto = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const secciones = pasos.map(p => document.getElementById(p.id)), final = document.getElementById("final");
const indice = [...taller.querySelectorAll(".t-pasos a")];

// Lo que va delante del código de un paso: el motor, las funciones de los pasos anteriores y la escena.
const previo = i => ["import numpy as np", datos.motor, ...pasos.slice(0, i).map((p, k) => leerCodigo(clave(k)) ?? p.solucion), datos.escena].join("\n\n\n");
const literal = x => JSON.stringify(JSON.stringify(x ?? null));

// ---------------------------------------------------------------- el escenario de un paso
function montarEscenario(i, nodo) {
  const paso = pasos[i], valores = Object.fromEntries(paso.mandos.filter(m => m.valor !== undefined).map(m => [m.id, m.valor]));
  const estados = {}; let modo = hecho(i) ? "tuyo" : "acabado", borrador = null, ocupado = false, pendiente = null, reloj = 0, juego = null, encendido = false;
  const vistas = el("div", { className: "t-vistas" }), frase = el("p", { className: "t-frase" }), aviso = el("p", { className: "t-aviso", hidden: true }), mandos = el("div", { className: "t-mandos" });
  frase.setAttribute("role", "status"); aviso.setAttribute("role", "status");
  const selector = el("div", { className: "segmentos" }); selector.setAttribute("role", "group"); selector.setAttribute("aria-label", T.quien);
  const botones = [["tuyo", T.tuyo], ["acabado", T.acabado]].map(([v, t]) => { const b = el("button", { type: "button", className: "boton", textContent: t, onclick: () => { cambiar(v); encender(); } }); b.dataset.v = v; return b; });
  selector.append(...botones);
  const encendedor = el("button", { type: "button", className: "t-encender" }, el("span", { className: "boton boton-principal", textContent: T.arrancar }), el("span", { textContent: T.muestra }));
  encendedor.addEventListener("click", () => encender());
  nodo.replaceChildren(selector, el("div", { className: "t-pantalla" }, vistas, encendedor), frase, aviso, mandos);

  function cambiar(v) { modo = v; juego?.parar(); botones.forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); }
  function pintar(r) {
    vistas.replaceChildren(...r.vistas.map(v => VISTAS[v.tipo](v, accion => pedir(accion)))); if (frase.textContent !== r.frase) frase.textContent = r.frase;
  }
  function encender() { if (!encendido) { encendido = true; encendedor.hidden = true; } return pedir(null); }
  const avisar = (texto, mal = false) => { aviso.textContent = texto ?? ""; aviso.hidden = !texto; aviso.classList.toggle("mal", mal); };

  // De una en una. Mientras se calcula, solo se recuerda la última petición.
  async function pedir(accion, limite) {
    if (!encendido) { encendido = true; encendedor.hidden = true; }
    if (ocupado) { pendiente = [accion, limite]; return null; }
    ocupado = true; const este = modo, codigo = (este === "tuyo" ? borrador ?? leerCodigo(clave(i)) ?? paso.inicial : paso.solucion);
    if (!preparado()) avisar(T.cargando);
    const tarda = setTimeout(() => preparado() && avisar(T.corriendo), 500); let r = null;
    try {
      r = JSON.parse(await ejecutar(`${codigo}\n\n\nescena_json(${i + 1}, ${literal(valores)}, ${literal(accion)}, ${literal(estados[este])})`, { previo: previo(i), limite }));
      if (este === modo) { estados[este] = r.estado; pintar(r); avisar(null); }
    } catch (f) {
      if (este === modo && f.motivo !== "parado") avisar(f.motivo === "python" ? T.roto(f.message) : f.motivo === "tiempo" ? T.lento : f.message, true);
      juego?.parar();
    } finally { clearTimeout(tarda); ocupado = false; }
    if (pendiente) { const p = pendiente; pendiente = null; return pedir(...p); }
    return r;
  }

  // ---- mandos
  const fila = el("div", { className: "fila" });
  const boton = (texto, alPulsar, principal) => { const b = el("button", { type: "button", className: "boton" + (principal ? " boton-principal" : ""), textContent: texto, onclick: alPulsar }); return b; };
  for (const m of paso.mandos) {
    if (m.tipo === "boton") fila.append(boton(m.texto, () => pedir(m.accion), m.principal));
    if (m.tipo === "deslizador") {
      const salida = el("output"), entrada = el("input", { type: "range", min: m.min, max: m.max, step: m.paso }); entrada.value = m.valor;
      const poner = () => { salida.textContent = String(m.entre ? +entrada.value / m.entre : entrada.value).replace(".", document.documentElement.lang === "es" ? "," : ".") + (m.unidad ?? ""); entrada.setAttribute("aria-valuetext", salida.textContent); };
      entrada.addEventListener("input", () => { poner(); valores[m.id] = +entrada.value; clearTimeout(reloj); reloj = setTimeout(() => pedir(null), 160); }); poner();
      mandos.append(el("label", { className: "control" }, m.nombre, salida, entrada));
    }
    if (m.tipo === "opciones") {
      const g = el("div", { className: "segmentos" }); g.setAttribute("role", "group"); g.setAttribute("aria-label", m.nombre);
      const marcar = () => [...g.children].forEach(b => b.setAttribute("aria-pressed", b.textContent === valores[m.id]));
      g.append(...m.opciones.map(o => boton(o, () => { valores[m.id] = o; marcar(); pedir(null); }))); marcar(); mandos.append(g);
    }
    if (m.tipo === "dibujo") selector.after(pizarra(m.nombre, T.borrar, d => { valores[m.id] = d; pedir(null); })); // arriba, junto a lo que contesta
    if (m.tipo === "foto") {
      const entrada = el("input", { type: "file", accept: "image/*", hidden: true }), quitar = boton(T.quitarFoto, () => { valores[m.id] = null; quitar.hidden = true; pedir(null); }); quitar.hidden = true;
      entrada.addEventListener("change", async () => {
        const f = entrada.files[0]; entrada.value = ""; if (!f) return;
        let imagen; try { imagen = await createImageBitmap(f); } catch { return; }
        const k = 120 / Math.max(imagen.width, imagen.height), c = el("canvas", { width: Math.max(1, Math.round(imagen.width * k)), height: Math.max(1, Math.round(imagen.height * k)) }), g = c.getContext("2d", { willReadFrequently: true });
        g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = "high"; g.drawImage(imagen, 0, 0, c.width, c.height);
        const d = g.getImageData(0, 0, c.width, c.height).data; let t = ""; for (let p = 0; p < d.length; p += 4) t += String.fromCharCode(d[p], d[p + 1], d[p + 2]);
        valores[m.id] = { ancho: c.width, alto: c.height, pixeles: btoa(t) }; quitar.hidden = false; pedir(null);
      });
      fila.append(boton(m.nombre, () => entrada.click()), entrada, quitar);
    }
    if (m.tipo === "juego") { juego = montarJuego(m, fila, pedir, () => estados[modo]); mandos.append(juego.cruceta); }
  }
  if (paso.mandos.some(m => m.principal)) nodo.querySelector(".t-pantalla").before(fila, frase); // lo que se pulsa una y otra vez, y su resultado, a la vista
  else if (fila.childElementCount) mandos.prepend(fila);
  cambiar(modo); if (modo === "tuyo" && !preparado()) pintar(muestras[paso.id]); else if (preparado()) encender(); else pintar(muestras[paso.id]);

  return {
    // Mientras escribes, el escenario se pone al día solo, si Python ya está en marcha.
    escrito(codigo) { borrador = codigo; if (!preparado()) return; clearTimeout(reloj); reloj = setTimeout(() => { if (juego?.activo) return; cambiar("tuyo"); pedir(null, 8); }, paso.lento ? 1500 : 600); },
    corrido(codigo) { borrador = codigo; clearTimeout(reloj); cambiar("tuyo"); return pedir(null); },
    irse() { clearTimeout(reloj); juego?.parar(); }, nodo,
  };
}

// La serpiente se lleva con las flechas: cada paso del juego llama a tus funciones.
function montarJuego(m, fila, pedir, estado) {
  let reloj = 0, rumbo = null, esperando = false;
  const b = el("button", { type: "button", className: "boton boton-principal", textContent: T.jugar });
  const parar = () => { clearInterval(reloj); if (reloj) b.textContent = estado()?.viva === false ? T.otraPartida : T.jugar; reloj = 0; };
  const tic = async () => { if (esperando || !b.isConnected) return b.isConnected ? undefined : parar(); esperando = true; const r = await pedir({ rumbo }); esperando = false; if (r && !r.vivo) parar(); };
  b.addEventListener("click", async () => { if (reloj) return parar(); if (estado()?.viva !== true || estado()?.hambre === undefined) { rumbo = null; const r = await pedir("nueva"); if (!r) return; } b.textContent = T.pausa; reloj = setInterval(tic, m.ritmo); });
  const girar = r => { rumbo = r; if (!reloj) b.click(); };
  const teclas = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
  addEventListener("keydown", e => { if (!b.isConnected || !(e.key in teclas) || !reloj || e.target.closest("textarea,input")) return; e.preventDefault(); rumbo = teclas[e.key]; });
  const flecha = (r, nombre, dibujo) => { const f = el("button", { type: "button", className: "boton", textContent: dibujo, onclick: () => girar(r) }); f.setAttribute("aria-label", nombre); return f; };
  const cruceta = el("div", { className: "t-cruceta" }, flecha(3, T.izquierda, "←"), el("div", {}, flecha(0, T.arriba, "↑"), flecha(2, T.abajo, "↓")), flecha(1, T.derecha, "→"));
  fila.append(b); return { parar, cruceta, get activo() { return !!reloj; } };
}

// ---------------------------------------------------------------- ir de paso en paso
const montados = []; let actual = -1;
function montar(i) {
  if (montados[i]) return montados[i];
  const s = secciones[i], p = pasos[i], hueco = s.querySelector("[data-editor]"), nodo = el("aside", { className: "escenario noche" }); nodo.setAttribute("aria-label", T.escenario);
  s.classList.add("con-escenario"); s.querySelector(".t-codigo").after(nodo);
  const escenario = montarEscenario(i, nodo), sigue = el("p", { className: "t-sigue", hidden: !hecho(i) }, el("a", { className: "boton boton-principal", href: "#" + (pasos[i + 1]?.id ?? "final"), textContent: pasos[i + 1] ? T.siguiente(pasos[i + 1].corto) : T.final }));
  montarEditor(hueco, {
    id: clave(i), inicial: p.inicial, pruebas: p.pruebas, solucion: p.solucion, pista: p.pista, previo: () => previo(i), titulo: p.corto,
    alCambiar: escenario.escrito,
    alCorrer: async codigo => { await escenario.corrido(codigo); if (nodo.getBoundingClientRect().bottom < 120 || nodo.getBoundingClientRect().top > innerHeight - 120) nodo.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" }); },
    alResolver: () => { sigue.hidden = false; marcar(); },
  });
  hueco.after(sigue); return montados[i] = escenario;
}
function marcar() {
  indice.forEach((a, i) => { const ya = i < pasos.length && hecho(i); a.classList.toggle("hecho", ya); a.querySelector(".estado")?.remove(); if (ya) a.append(el("span", { className: "oculto estado", textContent: `, ${T.hecho}` })); i === actual ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"); });
}
function mostrar(i, mover) {
  if (i !== actual) {
    if (montados[actual]) { montados[actual].irse(); parar(); }
    actual = i; [...secciones, final].forEach((s, k) => { s.hidden = k !== i; });
    if (i < pasos.length) montar(i); else terminar();
    marcar(); indice[i].scrollIntoView({ block: "nearest", inline: "center" });
  }
  if (mover) { taller.scrollIntoView({ block: "start", behavior: "auto" }); (secciones[i] ?? final).querySelector("h2").focus({ preventScroll: true }); }
}
const pedido = () => { const h = decodeURIComponent(location.hash.slice(1)); return h === "final" ? pasos.length : pasos.findIndex(p => p.id === h); };
for (const s of [...secciones, final]) s.querySelector("h2").tabIndex = -1;
addEventListener("hashchange", () => { const i = pedido(); if (i >= 0) mostrar(i, true); });

// ---------------------------------------------------------------- el programa entero, para llevárselo
function terminar() {
  const faltan = pasos.filter((_, i) => !hecho(i)).length, programa = [datos.motor, ...pasos.map((p, k) => leerCodigo(clave(k)) ?? p.solucion), datos.final].join("\n\n\n") + "\n";
  const bajar = el("button", { type: "button", className: "boton boton-principal", textContent: T.descargar, onclick: () => { const a = el("a", { href: URL.createObjectURL(new Blob([programa], { type: "text/x-python" })), download: datos.archivo }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); } });
  const copiar = el("button", { type: "button", className: "boton", textContent: T.copiar, onclick: async () => { try { await navigator.clipboard.writeText(programa); copiar.textContent = T.copiado; } catch {} } });
  if (!final.querySelector(".escenario")) { // el proyecto terminado, para usarlo aquí mismo
    const nodo = el("aside", { className: "escenario noche" }); nodo.setAttribute("aria-label", T.escenario); final.classList.add("con-escenario"); final.querySelector("[data-final]").after(nodo);
    montados[pasos.length] = montarEscenario(pasos.length - 1, nodo);
  }
  final.querySelector("[data-final]").replaceChildren(el("p", { textContent: faltan ? T.faltan(faltan) : T.tuyoEntero }), el("p", { className: "fila" }, bajar, copiar));
}
taller.classList.add("en-marcha");
const primero = pasos.findIndex((_, i) => !hecho(i));
mostrar(pedido() >= 0 ? pedido() : primero < 0 ? pasos.length : primero, pedido() > 0);
