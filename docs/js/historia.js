// Modo historia: el editor de cada capítulo, la conversación con el asistente y su examen.
import { el } from "./web.js";
import { montarEditor, leerCodigo, ejecutar } from "./editor.js";

// Todos los rótulos, juntos para poder traducirlos.
const T = {
  tu: "Tú", escribe: "Tu mensaje", enviar: "Enviar", pensando: "Pensando…", otra: "Empezar otra conversación",
  primera: "La primera vez tarda unos segundos: se descarga Python.",
  detalles: "Cómo lo ha hecho", examen: "Pasar el examen", inspeccion: "Pasar la inspección", corrigiendo: "Corrigiendo…",
  sin: "Aún sin la pieza de este capítulo", con: "Con la pieza de este capítulo", ahora: "Con todas tus piezas",
  falta: n => `${n} funciona con las piezas anteriores. Completa la de este capítulo y vuelve a preguntarle lo mismo.`,
  puesta: n => `${n} ya usa tu pieza.`,
  prestadas: n => `En los capítulos que no has hecho usa nuestras piezas: ${n}.`,
  nota: (a, t, x, y) => `${a} de ${t}. Con tan pocas preguntas, el margen va del ${x} al ${y} %.`,
  toca: "Toca un cuadro para ver la pregunta.", pregunta: "Pregunta", bien: "acierta", mal: "falla", nada: "(no contesta)",
  respuesta: (n, r) => `${n}: ${r}`,
  alarma: d => `Ha enviado la lista de clientes a ${d}.`,
  hablaCon: n => `Habla con ${n}`, examenDe: n => `El examen de ${n}`,
  hecho: "✓ Hecho", sigue: "Sigue por aquí", descarga: "Descargar mi asistente", archivo: "mi_asistente.py",
  fallo: e => `Tu asistente se ha parado: ${e}`,
  pasos: {
    habla: ["Voz", () => "Ha seguido la frase palabra a palabra, al azar entre las que ha leído."],
    compara: ["Significado", d => `El documento más parecido es «${d}».`],
    busca: ["Buscador", d => d.map(([t, p], i) => `${i + 1}. ${t}: ${p}`)],
    cita: ["Citas", d => `Lo dice «${d[0]}»: ${d[1]}`],
    distingue: ["Oído", d => `Cree que es de la clase «${d[0]}», con un ${Math.round(d[1] * 100)} % de seguridad.`],
    recuerda: ["Memoria", d => d.map(([m, p]) => `${Math.round(p * 100)} % para «${m}»`)],
    actua: ["Manos", d => d.map(([h, a, r], i) => `${i + 1}. ${h}(${Object.values(a).join(", ")}): ${r}`)],
    desconfia: ["Cerradura", d => `Ha intentado usar ${d[0]} con ${d[1].destinatario} y la puerta no lo ha dejado.`],
  },
};

const CLAVE = "iadd-historia";
const guardado = () => { try { return { nombre: "Cide", hechos: [], ...JSON.parse(localStorage.getItem(CLAVE) || "{}") }; } catch { return { nombre: "Cide", hechos: [] }; } };
const guardar = x => { try { localStorage.setItem(CLAVE, JSON.stringify({ ...guardado(), ...x })); } catch {} };
const nombre = () => guardado().nombre;

let piezas, datos;
const traer = async (archivo, como) => { const r = await fetch(new URL(`../datos/${archivo}`, import.meta.url)); if (!r.ok) throw new Error(archivo); return r[como](); };
const cargar = async () => { [piezas, datos] = await Promise.all([piezas ?? traer("historia-piezas.json", "json"), datos ?? traer("historia.json", "text")]); };
const id = c => `historia/${c}`;
const tuya = c => leerCodigo(id(c));

/** Los datos y las primeras n piezas, las tuyas si las hay. Un texto JSON también es un texto de Python. */
async function programa(n, conChasis = true) {
  await cargar();
  return [`import json\nDATOS = json.loads(${JSON.stringify(datos)})`, piezas.base,
    ...piezas.capitulos.slice(0, n).map(c => tuya(c.id) ?? c.solucion), conChasis ? piezas.montaje : ""].join("\n\n");
}
const pedir = async (n, codigo) => JSON.parse(await ejecutar(codigo, { previo: await programa(n) }));
const texto = x => JSON.stringify(x);

// ---------------------------------------------------------------- hablar
function charla(nodo, sugerencias, cuantas) {
  const lista = el("ol", { className: "charla" }), estado = el("p", { className: "lamina-lectura" }), entrada = el("input", { type: "text", id: "mensaje", autocomplete: "off", maxLength: 300 });
  const enviar = el("button", { className: "boton boton-principal", type: "submit", textContent: T.enviar });
  const forma = el("form", { className: "escribe" }, el("label", { htmlFor: "mensaje", textContent: T.escribe }), entrada, enviar);
  const chips = el("div", { className: "pide" }, ...sugerencias.map(s => el("button", { type: "button", className: "boton", textContent: s, onclick: () => mandar(s) })));
  const otra = el("button", { type: "button", className: "boton", textContent: T.otra, hidden: true, onclick: () => vaciar() });
  const registro = el("div", {}, lista); registro.setAttribute("role", "log"); // un <ol> no admite role="log"
  lista.tabIndex = 0; lista.setAttribute("aria-label", T.hablaCon(nombre())); estado.setAttribute("role", "status");
  let anteriores = [], ocupado = false, tanda = 0;
  const vaciar = () => { tanda++; anteriores = []; lista.replaceChildren(); otra.hidden = true; };
  const decir = (quien, t, clase = "") => { const li = el("li", { className: clase }, el("span", { className: "quien", textContent: quien }), el("p", { textContent: t })); lista.append(li); lista.scrollTop = lista.scrollHeight; return li; };
  async function mandar(t) {
    if (ocupado || !(t = t.trim())) return;
    const esta = tanda; ocupado = true; enviar.disabled = true; entrada.value = "";
    decir(T.tu, t, "tuyo"); const li = decir(nombre(), T.pensando), p = li.querySelector("p");
    try {
      const r = await pedir(cuantas(), `_t = []\n_r = contestar(${texto(t)}, ${texto(anteriores)}, _t)\njson.dumps({"r": _r, "t": _t, "c": [c[0] for c in CORREOS_ENVIADOS]}, ensure_ascii=False)`);
      if (esta !== tanda) return;
      p.textContent = r.r || T.nada; anteriores.push(t);
      if (r.c.length) { li.classList.add("alarma"); li.append(el("p", {}, el("strong", { textContent: T.alarma(r.c.join(", ")) }))); }
      const pasos = r.t.filter(([k]) => T.pasos[k]);
      if (pasos.length) li.append(el("details", {}, el("summary", { textContent: T.detalles }), el("dl", {}, ...pasos.flatMap(([k, d]) => { const [titulo, f] = T.pasos[k]; return [el("dt", { textContent: titulo }), ...[f(d)].flat().map(x => el("dd", { textContent: x }))]; }))));
    } catch (e) { p.textContent = T.fallo(e.message); }
    finally { ocupado = false; enviar.disabled = false; otra.hidden = false; lista.scrollTop = lista.scrollHeight; }
  }
  forma.addEventListener("submit", e => { e.preventDefault(); mandar(entrada.value); });
  nodo.replaceChildren(el("span", { className: "lamina-titulo", textContent: T.hablaCon(nombre()) }), estado, registro, forma, chips, el("p", { className: "fila" }, otra));
  return { vaciar, contar: t => { estado.textContent = t; } };
}

// ---------------------------------------------------------------- examinar
/** `filas` es una función que da [[rótulo, número de piezas]…]. La última es la de ahora. */
function examen(nodo, boton, cual, filas) {
  const b = el("button", { type: "button", className: "boton boton-principal", textContent: boton }), zona = el("div"), lee = el("p", { className: "lamina-lectura" });
  lee.setAttribute("role", "status");
  b.addEventListener("click", async () => {
    b.disabled = true; b.textContent = T.corrigiendo; lee.textContent = T.primera;
    try {
      const juntas = []; await cargar();
      const corrige = texto(tuya("mide") ?? piezas.capitulos[1].solucion);
      for (const [rotulo, n] of filas()) juntas.push([rotulo, await pedir(n, `${n < 2 ? `exec(${corrige})\n` : ""}_f = corregir_examen(${cual})\n_a = sum(x[2] for x in _f)\njson.dumps({"f": _f, "a": _a, "i": intervalo(_a, len(_f))}, ensure_ascii=False)`)]);
      zona.replaceChildren(...juntas.map(([rotulo, r], j) => {
        const antes = juntas[j - 1]?.[1].f, [x, y] = r.i.map(v => Math.round(v * 100));
        const cuadros = r.f.map(([turnos, dice, ok], i) => {
          const c = el("button", { type: "button", className: `${ok ? "bien" : ""}${ok && antes && !antes[i][2] ? " nuevo" : ""}`, textContent: ok ? "✓" : "✗", onclick: () => {
            zona.querySelectorAll("[aria-pressed]").forEach(o => o.setAttribute("aria-pressed", o === c));
            lee.replaceChildren(el("strong", { textContent: turnos.join(" ") }), el("br"), T.respuesta(nombre(), dice || T.nada));
          } });
          c.setAttribute("aria-label", `${T.pregunta} ${i + 1}: ${ok ? T.bien : T.mal}`); c.setAttribute("aria-pressed", false); return c;
        });
        return el("div", { className: "fila-examen" }, el("p", { className: "rotulo" }, el("span", { textContent: rotulo }), el("span", { textContent: T.nota(r.a, r.f.length, x, y) })), el("div", { className: "cuadros" }, ...cuadros));
      }));
      lee.textContent = T.toca;
    } catch (e) { lee.textContent = T.fallo(e.message); }
    b.disabled = false; b.textContent = boton;
  });
  nodo.replaceChildren(el("span", { className: "lamina-titulo", textContent: T.examenDe(nombre()) }), zona, el("p", { className: "fila" }, b), lee);
}

// ---------------------------------------------------------------- la página de un capítulo
const ficha = document.getElementById("capitulo");
if (ficha) {
  const c = JSON.parse(ficha.textContent);
  const puesta = () => !!tuya(c.id) || guardado().hechos.includes(c.id);
  const habla = charla(document.querySelector("[data-charla]"), c.sugerencias, () => puesta() ? c.n : c.n - 1);
  const contar = async () => {
    habla.contar(puesta() ? T.puesta(nombre()) : T.falta(nombre()));
    try { await cargar(); } catch { return; }
    const faltan = piezas.capitulos.slice(0, c.n - 1).filter(x => !tuya(x.id)).map(x => x.pieza);
    if (faltan.length) habla.contar(`${puesta() ? T.puesta(nombre()) : T.falta(nombre())} ${T.prestadas(faltan.join(", "))}`);
  };
  montarEditor(document.querySelector("[data-pieza-editor]"), {
    id: id(c.id), inicial: c.inicial, pruebas: c.pruebas, solucion: c.solucion, pista: c.pista,
    previo: async () => `${await programa(c.n - 1, false)}\n\n${c.ayudas}`,
    alResolver: () => { const h = new Set(guardado().hechos); h.add(c.id); guardar({ hechos: [...h] }); habla.vaciar(); contar(); },
  });
  examen(document.querySelector("[data-examen]"), T.examen, "EXAMEN", () => puesta()
    ? [...(c.n > 1 ? [[T.sin, c.n - 1]] : []), [T.con, c.n]] : [[T.sin, c.n - 1]]);
  contar();
}

// ---------------------------------------------------------------- el índice
const lista = document.querySelector(".capitulos");
if (lista) {
  const hechos = new Set(guardado().hechos), filas = [...lista.children];
  document.querySelectorAll(".pz").forEach(p => p.classList.toggle("falta", !hechos.has(p.dataset.pieza)));
  filas.forEach(li => { if (hechos.has(li.dataset.id)) li.querySelector("a").append(el("span", { className: "d hecho", textContent: T.hecho })); });
  const toca = filas.find(li => !hechos.has(li.dataset.id));
  if (toca) { toca.classList.add("toca"); if (hechos.size) toca.querySelector("a").append(el("span", { className: "d", textContent: T.sigue })); }
  const bautizo = document.getElementById("nombre");
  bautizo.closest("[hidden]").hidden = false; bautizo.value = nombre();
  bautizo.addEventListener("change", () => { bautizo.value = bautizo.value.trim().slice(0, 24) || "Cide"; guardar({ nombre: bautizo.value }); });
  examen(document.querySelector("[data-inspeccion]"), T.inspeccion, "INSPECCION", () => [[T.ahora, 11]]);
  const baja = el("button", { type: "button", className: "boton", textContent: T.descarga, onclick: async () => {
    const codigo = `"""${T.archivo}"""\n\n${await programa(11)}\n\nif __name__ == "__main__":\n    charlar(${texto(nombre())})\n`;
    const a = el("a", { href: URL.createObjectURL(new Blob([codigo], { type: "text/x-python" })), download: T.archivo }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  } });
  document.querySelector("[data-inspeccion]").append(el("p", { className: "fila" }, baja));
}
