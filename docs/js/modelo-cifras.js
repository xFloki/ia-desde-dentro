// La red de proyectos/lee-tu-letra, con sus mismos pesos.
import { cargarPesos, densa, softmax } from "./pesos.js";
const { ficha, pesos: [W1, b1, W2, b2, W3, b3], resto } = await cargarPesos("cifras");
export const ejemplos = ficha.ejemplos.map((cifra, i) => ({ cifra, imagen: Float32Array.from(resto.subarray(i * 784, i * 784 + 784), v => v / 255) }));
function convolucion(x, lado, canales, W, b) {
  const sale = b.length, fuera = lado / 2, y = new Float32Array(fuera * fuera * sale), ventana = new Float32Array(25 * canales);
  for (let p = 0; p < fuera * fuera; p++) {
    const f = Math.floor(p / fuera) * 2 - 2, c = p % fuera * 2 - 2;
    for (let i = 0; i < 25; i++) { const a = f + Math.floor(i / 5), d = c + i % 5, dentro = a >= 0 && a < lado && d >= 0 && d < lado; for (let k = 0; k < canales; k++) ventana[i * canales + k] = dentro ? x[(a * lado + d) * canales + k] : 0; }
    densa(ventana, W, b).forEach((v, j) => y[p * sale + j] = Math.max(0, v));
  }
  return y;
}
// imagen: 784 números de 0 a 1, por filas. mapas: 14 × 14 casillas con lo que responde cada uno de los 12 filtros.
export function leerCifra(imagen) {
  const mapas = convolucion(imagen, 28, 1, W1, b1);
  return { mapas, p: softmax(densa(convolucion(mapas, 14, 12, W2, b2), W3, b3)) };
}
