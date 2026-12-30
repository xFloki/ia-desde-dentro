// Python en la página: un solo hilo compartido, con cola, límite de tiempo y botón de parar.
//   const { valor } = await ejecutar("1 + 1", { alImprimir: texto => … });
export const LIMITE = 30; // segundos que puede tardar un programa antes de pararlo
let obrero = null, cargado = false, serie = 0, cola = Promise.resolve(), actual = null;

function despertar() {
  if (obrero) return;
  cargado = false;
  obrero = new Worker(new URL("python-obrero.js", import.meta.url), { type: "module" });
  const roto = mensaje => { apagar(); actual?.acabar({ motivo: "sin-python", mensaje }); };
  obrero.addEventListener("error", e => roto(e.message || "worker"));
  obrero.addEventListener("message", ({ data }) => {
    if (data.tipo === "listo") cargado = true;
    else if (data.tipo === "sin-python") roto(data.mensaje);
    else if (data.tipo === "salida") actual?.alImprimir?.(data.texto);
    else if (data.n !== actual?.n) return;
    else if (data.tipo === "empieza") { actual.alEmpezar?.(); actual.reloj = setTimeout(() => { apagar(); actual?.acabar({ motivo: "tiempo" }); }, (actual.limite ?? LIMITE) * 1000); }
    else if (data.tipo === "fin") actual.acabar(null, data.resultado);
  });
}
function apagar() { obrero?.terminate(); obrero = null; cargado = false; }

export const preparado = () => cargado;
// Para lo que se esté ejecutando. Hay que tirar el hilo entero: el siguiente programa vuelve a preparar Python, ya desde la caché.
export function parar() { if (!actual) return; apagar(); actual.acabar({ motivo: "parado" }); }

// Pone una petición en la cola: { codigo, previo, pruebas, ensenar }. `previo` puede ser una función asíncrona que devuelve texto.
// `limite`: segundos, si no valen los de siempre. Rechaza con { motivo: "parado" | "tiempo" | "sin-python" | "previo" }. Un error de Python no rechaza: va en resultado.error.
export function pedir({ previo = "", ...peticion }, { alImprimir, alEmpezar, alCargar, limite } = {}) {
  const turno = cola.then(async () => {
    let antes; try { antes = typeof previo === "function" ? await previo() : previo; } catch (e) { throw { motivo: "previo", mensaje: String(e?.message ?? e) }; }
    return new Promise((bien, mal) => {
      const n = ++serie;
      actual = { n, alImprimir, alEmpezar, limite, acabar(fallo, resultado) { clearTimeout(this.reloj); actual = null; fallo ? mal(fallo) : bien(resultado); } };
      despertar(); if (!cargado) alCargar?.();
      obrero.postMessage({ n, peticion: { ...peticion, previo: antes } });
    });
  });
  cola = turno.catch(() => {});
  return turno;
}
