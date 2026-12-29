"""Calcula con modelos reales los embeddings que usan el módulo 13 y la web.

Requiere: pip install onnxruntime "tokenizers<1"

De Hugging Face, descarga a dos carpetas el archivo .onnx y el tokenizer.json de:
- Xenova/multilingual-e5-small (MIT), onnx/model_int8.onnx: preguntas y pasajes
- Xenova/paraphrase-multilingual-MiniLM-L12-v2 (Apache-2.0), onnx/model_quantized.onnx: palabras

    python herramientas/calcular_embeddings.py carpeta/e5 carpeta/minilm
"""

import csv
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "modulos" / "13-rag"))
from rag import cargar_documentos, cargar_preguntas, trocear  # noqa: E402


class Modelo:
    """Transformer codificador: el embedding es la media de los vectores de sus tokens."""

    def __init__(self, carpeta):
        import onnxruntime as ort
        from tokenizers import Tokenizer

        self.tok = Tokenizer.from_file(str(Path(carpeta) / "tokenizer.json"))
        self.tok.no_padding()
        self.sesion = ort.InferenceSession(str(next(Path(carpeta).glob("model_*.onnx"))))

    def tokens(self, texto) -> np.ndarray:
        c = self.tok.encode(texto)
        entrada = {"input_ids": [c.ids[:512]], "attention_mask": [c.attention_mask[:512]],
                   "token_type_ids": [[0] * len(c.ids[:512])]}
        nombres = {e.name for e in self.sesion.get_inputs()}
        entrada = {k: np.array(v, dtype=np.int64) for k, v in entrada.items() if k in nombres}
        return self.sesion.run(None, entrada)[0][0]

    def __call__(self, textos, prefijo=""):
        V = np.array([self.tokens(prefijo + t).mean(0) for t in textos])
        return V / np.linalg.norm(V, axis=1, keepdims=True)


def b64(x: np.ndarray) -> str:
    import base64
    return base64.b64encode(x.tobytes()).decode()


def main():
    # E5 se entrenó con prefijos: 'query: ' para preguntas y 'passage: ' para textos
    e5, minilm = Modelo(sys.argv[1]), Modelo(sys.argv[2])
    docs = cargar_documentos()
    pasajes = {m: trocear(docs, m) for m in ("frase", "parrafo", "documento")}
    textos = [t.texto for ts in pasajes.values() for t in ts]
    # el módulo 14 compara también el trozo con el título de su documento delante
    textos += [f"{t.titulo}. {t.texto}" for m in ("frase", "parrafo") for t in pasajes[m]]
    textos = list(dict.fromkeys(textos))
    preguntas = [p["pregunta"] for p in cargar_preguntas()]
    V = np.concatenate([e5(textos, "passage: "), e5(preguntas, "query: ")])
    np.savez_compressed(RAIZ / "datos" / "embeddings-e5.npz",
                        textos=np.array(textos + preguntas), vectores=V.astype(np.float16))

    # los mensajes del proyecto clasificador: para clasificar, E5 pide siempre 'query: '
    proyecto = RAIZ / "proyectos" / "clasificador-de-mensajes"
    with open(proyecto / "mensajes.csv", encoding="utf-8", newline="") as f:
        mensajes = [fila["texto"] for fila in csv.DictReader(f)]
    np.savez_compressed(proyecto / "mensajes-e5.npz", textos=np.array(mensajes),
                        vectores=e5(mensajes, "query: ").astype(np.float16))

    # un vector por token (módulo 14), reducidos a 64 dimensiones con PCA
    parrafos = [t.texto for t in pasajes["parrafo"]]
    por_token = [e5.tokens("passage: " + t) for t in parrafos]
    por_token += [e5.tokens("query: " + t) for t in preguntas]
    X = np.concatenate(por_token)
    _, _, eje = np.linalg.svd(X - X.mean(0), full_matrices=False)
    np.savez_compressed(RAIZ / "datos" / "tokens-e5.npz", textos=np.array(parrafos + preguntas),
                        cortes=np.cumsum([0] + [len(v) for v in por_token]),
                        vectores=((X - X.mean(0)) @ eje[:64].T).astype(np.float16))

    # versión para la web: int8 y solo lo necesario
    fila = {t: i for i, t in enumerate(textos + preguntas)}
    q = np.round(V / np.abs(V).max() * 127).astype(np.int8)
    web = {
        "d": V.shape[1],
        "trozos": {m: [{"doc": t.doc, "titulo": t.titulo, "texto": t.texto, "v": fila[t.texto]}
                       for t in ts] for m, ts in pasajes.items()},
        "preguntas": [{**p, "v": fila[p["pregunta"]]} for p in cargar_preguntas()],
        "vectores": b64(q),
    }
    (RAIZ / "docs" / "datos").mkdir(parents=True, exist_ok=True)
    (RAIZ / "docs" / "datos" / "rag.json").write_text(json.dumps(web, ensure_ascii=False), "utf-8")

    grupos = json.loads((RAIZ / "datos" / "palabras.json").read_text(encoding="utf-8"))
    lista = [(w, g) for g, ws in grupos.items() for w in ws]
    P = minilm([w for w, _ in lista])
    P -= P.mean(0)  # quitar la dirección común hace las similitudes más informativas
    P /= np.linalg.norm(P, axis=1, keepdims=True)
    S = P @ P.T
    U, s, _ = np.linalg.svd(P, full_matrices=False)
    xy = U[:, :2] * s[:2]
    web = {"palabras": [w for w, _ in lista], "grupos": [g for _, g in lista],
           "xy": np.round(xy / np.abs(xy).max(0), 3).tolist(),
           "similitud": np.round(S, 3).tolist()}
    (RAIZ / "docs" / "datos" / "palabras.json").write_text(json.dumps(web, ensure_ascii=False), "utf-8")
    print(len(textos), "pasajes,", len(preguntas), "preguntas,", len(lista), "palabras")
    for i in (0, 20, 45):
        print(lista[i][0], "->", [lista[j][0] for j in np.argsort(-S[i])[1:6]])


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    main()
