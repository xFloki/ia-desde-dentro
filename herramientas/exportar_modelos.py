"""Deja en docs/datos/ los modelos del curso, listos para el navegador.

Las redes se guardan en enteros de 8 bits: cada fila de cada matriz lleva su propia escala. Ocupan la
cuarta parte que en 32 bits y casi no pierden calidad (el programa lo mide). Es la cuantización del módulo 21.

    python herramientas/exportar_modelos.py          # todos
    python herramientas/exportar_modelos.py raya     # solo uno
"""

import csv
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parents[1]
for modulo in ("07-transformer", "04-tokenizacion"):
    sys.path.insert(0, str(RAIZ / "modulos" / modulo))
sys.path.insert(0, str(RAIZ / "modulos" / "29-deteccion-y-segmentacion"))
sys.path.insert(0, str(RAIZ / "modulos" / "33-modelos-del-mundo"))
for proyecto in ("lee-tu-letra", "cuatro-en-raya", "inventa-cifras", "adivina-mi-dibujo"):
    sys.path.insert(0, str(RAIZ / "proyectos" / proyecto))

from bpe import BPE  # noqa: E402
from transformer import GPT, perdida_media  # noqa: E402

DESTINO = RAIZ / "docs" / "datos"
texto = (RAIZ / "datos" / "quijote.txt").read_text(encoding="utf-8")


def empaquetar(parametros) -> tuple[bytes, list]:
    """Una escala por fila y el resto en 8 bits. Deja en `parametros` los valores redondeados, para medirlos."""
    escalas, enteros, formas = [], [], []
    for p in parametros:
        W = np.atleast_2d(p.datos)
        W = W.reshape(-1, W.shape[-1])
        escala = np.maximum(np.abs(W).max(1, keepdims=True), 1e-9) / 127
        Q = np.round(W / escala).astype(np.int8)
        p.datos = (Q * escala).reshape(p.datos.shape).astype(np.float32)
        formas.append(list(W.shape))
        escalas.append(escala.ravel().astype("<f4").tobytes())
        enteros.append(Q.tobytes())
    return b"".join(escalas) + b"".join(enteros), formas


def exportar_musica():
    carpeta = RAIZ / "proyectos" / "compone-una-melodia"
    modelo, vocab = GPT.cargar(carpeta / "pesos.npz")
    datos, formas = empaquetar(modelo.parametros())
    (DESTINO / "musica.bin").write_bytes(datos)
    fichas = json.loads((carpeta / "fichas.json").read_text(encoding="utf-8"))
    ficha = dict(letras=vocab.letras, fichas=fichas, formas=formas, **modelo.config)
    (DESTINO / "musica.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"Música: {len(datos) / 1024:.0f} KB")


def exportar_inventar():
    from inventar import Red
    red = Red.cargar()
    datos, formas = empaquetar(red.parametros())
    (DESTINO / "inventar.bin").write_bytes(datos)
    (DESTINO / "inventar.json").write_text(json.dumps(dict(formas=formas)))
    print(f"Inventar cifras: {len(datos) / 1024:.0f} KB")


def exportar_dibujos():
    import adivinar
    red, (dibujos, y, _) = adivinar.Red.cargar(), adivinar.cargar("examen", 40)
    x = np.stack([adivinar.pintar(d) for d in dibujos]).astype(np.float32)
    antes = (adivinar.probabilidades(red, x).argmax(1) == y).mean()
    datos, formas = empaquetar(red.parametros())
    despues = (adivinar.probabilidades(red, x).argmax(1) == y).mean()
    (DESTINO / "dibujos.bin").write_bytes(datos)
    ficha = dict(formas=formas, cosas=list(adivinar.COSAS.values()))
    (DESTINO / "dibujos.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"Dibujos: {len(datos) / 1024:.0f} KB, acierto {antes:.1%} en 16 bits y {despues:.1%} en 8 bits")


def exportar_lora():
    """Un adaptador LoRA de rango 4 que enseña recetas al GPT del Quijote (el del módulo 9). Va en 32 bits: es pequeño."""
    sys.path.insert(0, str(RAIZ / "modulos" / "09-ajuste-fino"))
    import lora
    rng = np.random.default_rng(0)
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    recetas = (RAIZ / "datos" / "recetas.txt").read_text(encoding="utf-8").strip().split("\n")
    ps = lora.poner_lora(modelo, 4, rng)
    lora.ajustar(modelo, ps, vocab.codificar("\n".join(recetas[:9])), 150, 3e-3, rng)
    adaptadores = [getattr(getattr(b, s) if s else b, n) for b in modelo.bloques for s, n in lora.CAPAS]
    datos = b"".join(m.datos.astype("<f4").tobytes() for a in adaptadores for m in (a.A, a.B))
    (DESTINO / "lora-recetas.bin").write_bytes(datos)
    ficha = dict(escala=adaptadores[0].escala, rango=4, capas=[n for s, n in lora.CAPAS], parametros=sum(p.datos.size for p in ps),
                 prueba=lora.generar(modelo, vocab, "Corta ", 60, temperatura=0.6))
    (DESTINO / "lora-recetas.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"LoRA: {len(datos) / 1024:.0f} KB, {ficha['parametros']:,} parámetros")


def exportar_clip():
    """El CLIP en miniatura del módulo 18, entrenado como allí. Va en 32 bits: es pequeño."""
    sys.path.insert(0, str(RAIZ / "modulos" / "18-multimodal"))
    import clip
    rng = np.random.default_rng(0)
    modelo, vistas = clip.entrenar(rng)
    datos = b"".join(p.datos.astype("<f4").tobytes() for p in modelo.parametros())
    (DESTINO / "clip.bin").write_bytes(datos)
    x = clip.dibujar("amarillo", "triángulo", np.random.default_rng(1)).ravel()
    ficha = dict(vocab=list(clip.VOCAB), formas=[list(p.datos.shape) for p in modelo.parametros()], colores=clip.COLORES,
                 figuras=clip.FORMAS, retenidas=clip.RETENIDAS, lado=clip.LADO, prueba=dict(imagen=x.round(5).tolist(),
                 parecidos=(modelo.imagen(x[None]).datos @ modelo.frase(["un triángulo amarillo", "dibujo de un cuadrado azul"]).datos.T)[0].tolist()))
    (DESTINO / "clip.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"CLIP: {len(datos) / 1024:.0f} KB; combinaciones vistas {clip.acierto(modelo, vistas, rng):.0%}, no vistas {clip.acierto(modelo, clip.RETENIDAS, rng):.0%}")


def exportar_cifras():
    from cifras import Red, cargar, predecir
    red, (x, y) = Red.cargar(), cargar("t10k")
    antes = (predecir(red, x).argmax(1) == y).mean()
    datos, formas = empaquetar(red.parametros())
    p = predecir(red, x)
    # Diez ejemplos claros y cuatro en los que se equivoca muy convencida.
    fallos = np.flatnonzero(p.argmax(1) != y)
    ejemplos = [int(np.flatnonzero(y == c)[0]) for c in range(10)]
    ejemplos += [int(i) for i in fallos[np.argsort(-p[fallos].max(1))][:4]]
    datos += (x[ejemplos] * 255).astype(np.uint8).tobytes()
    (DESTINO / "cifras.bin").write_bytes(datos)
    (DESTINO / "cifras.json").write_text(json.dumps(dict(formas=formas, ejemplos=[int(y[i]) for i in ejemplos])))
    print(f"Cifras: {len(datos) / 1024:.0f} KB, acierto {antes:.2%} en 32 bits y {(p.argmax(1) == y).mean():.2%} en 8 bits")


def exportar_raya():
    from cerebro import Red
    from jugar import torneo
    red = Red.cargar()
    antes = torneo(red, 0, 4)
    datos, formas = empaquetar(red.parametros())
    (DESTINO / "raya.bin").write_bytes(datos)
    (DESTINO / "raya.json").write_text(json.dumps(dict(formas=formas)))
    print(f"Cuatro en raya: {len(datos) / 1024:.0f} KB, contra el que mira 4 jugadas {antes} en 16 bits y {torneo(red, 0, 4)} en 8")


def exportar_vision():
    """Los dos detectores y la U-Net del módulo 29. Se entrenan aquí mismo: alrededor de un minuto."""
    from concurrent.futures import ProcessPoolExecutor

    from vision import aprender, iou_por_clase, lote, puntuar, sin_repetir
    nombres = ["aprenden todas las casillas del objeto", "aprende solo la del centro", "U-Net, con atajos"]
    with ProcessPoolExecutor(3) as grupo:
        redes = list(grupo.map(aprender, nombres, [600] * 3))
    datos, formas = empaquetar([p for r in redes for p in r.parametros()])
    x, mapa, cajas = lote(np.random.default_rng(99), 200)
    for nombre, red in zip(nombres, redes[:2]):
        p, c = puntuar([sin_repetir(d) for d in red.detectar(x)], cajas)
        print(f"Detector ({nombre}): precisión {p:.0%} y cobertura {c:.0%} en 8 bits")
    print(f"U-Net: IoU medio {iou_por_clase(redes[2](x).datos.argmax(-1), mapa)[1:].mean():.2f} en 8 bits, {len(datos) / 1024:.0f} KB en total")
    (DESTINO / "vision.bin").write_bytes(datos)
    # Una imagen con sus respuestas, para comprobar que el navegador calcula lo mismo.
    muestra = dict(imagen=x[0].ravel().round(4).tolist(), centro=redes[1](x[:1]).datos.ravel()[:64].round(3).tolist(),
                   pixeles=redes[2](x[:1]).datos[0].argmax(-1).ravel().tolist())
    (DESTINO / "vision.json").write_text(json.dumps(dict(formas=formas)))
    (RAIZ / "tests" / "vision-muestra.json").write_text(json.dumps(muestra))


def exportar_mundo():
    """El modelo del péndulo del módulo 33 tras 1, 3 y 8 partidas."""
    from mundo import Modelo, episodio, juntar, nota
    rng, sueltos, normas = np.random.default_rng(0), [], []
    vivido, _ = episodio(rng)
    for partida in range(1, 9):
        modelo = Modelo(partida).aprender(*juntar(vivido))
        vivido += episodio(rng, modelo)[0]
        if partida in (1, 3, 8):
            sueltos.append(modelo)
    datos, formas = empaquetar([p for m in sueltos for p in m.red.parametros()])
    for m in sueltos:
        normas.append(dict(media=m.media.tolist(), ancho=m.ancho.tolist()))
    print(f"Péndulo: {len(datos) / 1024:.0f} KB, premio en 8 bits tras 1, 3 y 8 partidas: "
          + ", ".join(f"{nota(m):.2f}" for m in sueltos))
    s, a = np.array([[0.6, 0.8, -1.5]]), np.array([1.2])
    (DESTINO / "mundo.bin").write_bytes(datos)
    (DESTINO / "mundo.json").write_text(json.dumps(dict(formas=formas, normas=normas, prueba=[m(s, a)[0].tolist() for m in sueltos])))


def exportar_gpt():
    modelo, vocab = GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    prueba = vocab.codificar(texto)[-20_000:]
    antes = perdida_media(modelo, prueba, np.random.default_rng(0), 4)
    datos, formas = empaquetar(modelo.parametros())
    despues = perdida_media(modelo, prueba, np.random.default_rng(0), 4)
    (DESTINO / "gpt.bin").write_bytes(datos)
    ficha = dict(letras=vocab.letras, formas=formas, **modelo.config)
    (DESTINO / "gpt.json").write_text(json.dumps(ficha, ensure_ascii=False), encoding="utf-8")
    print(f"GPT: {len(datos) / 1024:.0f} KB, pérdida {antes:.3f} en 32 bits y {despues:.3f} en 8 bits")


def exportar_textos():
    """Dos textos para entrenar un GPT en el navegador: el Quijote y el propio código del curso."""
    (DESTINO / "texto-quijote.txt").write_text(texto[:220_000], encoding="utf-8", newline="\n")
    codigo = "\n\n".join(p.read_text(encoding="utf-8") for p in sorted((RAIZ / "modulos").glob("*/*.py")))
    (DESTINO / "texto-codigo.txt").write_text(codigo[:220_000], encoding="utf-8", newline="\n")


def exportar_mensajes():
    """Los mensajes de ejemplo del clasificador."""
    with (RAIZ / "proyectos" / "clasificador-de-mensajes" / "mensajes.csv").open(encoding="utf-8", newline="") as f:
        filas = [[x["texto"], x["etiqueta"]] for x in csv.DictReader(f)]
    (DESTINO / "mensajes.json").write_text(json.dumps(filas, ensure_ascii=False), encoding="utf-8")


def exportar_documentos():
    """La carpeta de ejemplo del chat, tal cual."""
    carpeta = {r.name: r.read_text(encoding="utf-8") for r in sorted((RAIZ / "datos" / "barataria").glob("*.md"))}
    (DESTINO / "barataria.json").write_text(json.dumps(carpeta, ensure_ascii=False), encoding="utf-8")


def exportar_rag():
    """Lo que encuentra el buscador del módulo 13 con cada pieza del 14 puesta o quitada. Los vectores son de E5 y no caben en la web."""
    sys.path.insert(0, str(RAIZ / "modulos" / "13-rag"))
    sys.path.insert(0, str(RAIZ / "modulos" / "14-rag-avanzado"))
    from rag import BM25, Precalculados, cargar_documentos, cargar_preguntas, fusion_rrf, trocear
    from reordenar import PorToken
    docs, preguntas, emb, tokens = cargar_documentos(), cargar_preguntas(), Precalculados(), PorToken()
    salida = {"preguntas": [[p["pregunta"], p["clave"]] for p in preguntas], "trozos": {}, "busquedas": {}}
    for tipo in ("frase", "parrafo"):
        ts = trocear(docs, tipo)
        salida["trozos"][tipo] = [[t.titulo, t.texto] for t in ts]
        lexico = BM25([f"{t.titulo}. {t.texto}" for t in ts])
        for titulo in (False, True):
            V = emb([f"{t.titulo}. {t.texto}" if titulo else t.texto for t in ts])
            for modo in ("lexico", "semantico", "hibrido"):
                for reordenar in (False, True):
                    filas = []
                    for p in preguntas:
                        lex, sem = lexico.puntuar(p["pregunta"]), V @ emb([p["pregunta"]])[0]
                        puntos = {"lexico": lex, "semantico": sem, "hibrido": fusion_rrf([lex, sem])}[modo]
                        orden = [int(i) for i in np.argsort(-puntos, kind="stable")[:10]]
                        if reordenar:
                            try:
                                orden.sort(key=lambda i: -tokens.maxsim(p["pregunta"], ts[i].texto))
                            except KeyError:  # solo hay vectores por palabra de los párrafos
                                filas = None
                                break
                        filas.append(orden[:3])
                    if filas is not None:
                        salida["busquedas"][f"{tipo}-{int(titulo)}-{modo}-{int(reordenar)}"] = filas
    (DESTINO / "rag-avanzado.json").write_text(json.dumps(salida, ensure_ascii=False), encoding="utf-8")
    for clave, filas in salida["busquedas"].items():
        ts = salida["trozos"][clave.split("-")[0]]
        print(clave, sum(p[1] in ts[f[0]][1] for p, f in zip(salida["preguntas"], filas)), sum(any(p[1] in ts[i][1] for i in f) for p, f in zip(salida["preguntas"], filas)))


def exportar_idiomas():
    """Las cuentas del proyecto adivina-el-idioma, tal cual (las escribe idiomas.py --entrenar)."""
    (DESTINO / "idiomas.json").write_bytes((RAIZ / "proyectos" / "adivina-el-idioma" / "modelo.json").read_bytes())


def exportar_corrector():
    """Las cuentas de palabras del corrector (las escribe corrector.py --entrenar). Ojo: palabras.json es de embeddings."""
    (DESTINO / "corrector.json").write_bytes((RAIZ / "proyectos" / "corrige-mis-faltas" / "palabras.json").read_bytes())


def exportar_frutas():
    """El clasificador de la guía «Clasificar», con parte de las frutas que vio. Son nueve números: van sin comprimir."""
    sys.path.insert(0, str(RAIZ / "guias"))
    import clasificar as c
    modelo = c.entrenado()
    x, y = c.recoger(100, np.random.default_rng(0))
    ejemplos = [[round(float(a), 2), round(float(b), 2), int(k)] for (a, b), k in zip(x[::2], y[::2])]
    ficha = dict(W=modelo.W.round(5).tolist(), b=modelo.b.round(5).tolist(), ejemplos=ejemplos)
    (DESTINO / "frutas.json").write_text(json.dumps(ficha), encoding="utf-8")


def exportar_tokenizador():
    bpe = BPE().entrenar(texto[:200_000], 800)
    (DESTINO / "bpe.json").write_text(json.dumps([list(par) for par in bpe.fusiones]), encoding="utf-8")
    print(f"Tokenizador: {len(bpe.fusiones)} fusiones")


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    todos = dict(gpt=exportar_gpt, tokenizador=exportar_tokenizador, cifras=exportar_cifras, raya=exportar_raya,
                 textos=exportar_textos, mensajes=exportar_mensajes, documentos=exportar_documentos,
                 vision=exportar_vision, mundo=exportar_mundo, inventar=exportar_inventar, musica=exportar_musica, lora=exportar_lora, clip=exportar_clip,
                 dibujos=exportar_dibujos, rag=exportar_rag, idiomas=exportar_idiomas, corrector=exportar_corrector, frutas=exportar_frutas)
    for nombre in sys.argv[1:] or todos:
        todos[nombre]()
