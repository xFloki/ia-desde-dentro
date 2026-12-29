// Python en un hilo aparte: si un programa se queda en bucle, la página sigue viva y se puede parar.
// Pyodide es CPython compilado a WebAssembly. Pesa unos megas, así que solo se baja al pulsar «Ejecutar».
const PYODIDE = "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/";
const TOPE = 20000; // letras de salida: un print dentro de un bucle infinito no debe llenar la memoria

let salida = "", escritas = 0, ultimo = 0;
function soltar() { if (salida) postMessage({ tipo: "salida", texto: salida }); salida = ""; ultimo = performance.now(); }
function escribir(linea) {
  if (escritas > TOPE) return;
  escritas += linea.length + 1;
  salida += escritas > TOPE ? "…\n" : linea + "\n";
  if (escritas > TOPE || performance.now() - ultimo > 60) soltar();
}

async function preparar() {
  const { loadPyodide } = await import(PYODIDE + "pyodide.mjs");
  const [py, corrector] = await Promise.all([
    loadPyodide({ indexURL: PYODIDE, packages: ["numpy"] }),
    fetch(new URL("../../datos/corrector.py", import.meta.url)).then(r => { if (!r.ok) throw new Error("corrector.py"); return r.text(); }),
  ]);
  py.setStdout({ batched: escribir }); py.setStderr({ batched: escribir }); py.setStdin({ error: true });
  py.FS.writeFile("corrector.py", corrector);
  py.runPython("import sys; sys.path.insert(0, '.')");
  return py.pyimport("corrector");
}
const listo = preparar();
listo.then(() => postMessage({ tipo: "listo" }), e => postMessage({ tipo: "sin-python", mensaje: String(e?.message ?? e) }));

addEventListener("message", async ({ data }) => {
  let corrector; try { corrector = await listo; } catch { return; }
  salida = ""; escritas = 0; ultimo = performance.now();
  postMessage({ tipo: "empieza", n: data.n });
  let resultado;
  try { resultado = JSON.parse(corrector.corregir_json(JSON.stringify(data.peticion))); }
  catch (e) { resultado = { error: { tipo: "Interno", mensaje: String(e?.message ?? e), linea: null }, pruebas: [] }; }
  soltar();
  postMessage({ tipo: "fin", n: data.n, resultado });
});
