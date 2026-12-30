"""La web: enlaces, marcas y que lo publicado salga de los README actuales."""

import json
import re
import shutil
import subprocess
import threading
import urllib.request
from pathlib import Path

import numpy as np
import pytest

RAIZ = Path(__file__).resolve().parents[1]
DOCS = RAIZ / "docs"
PAGINAS = sorted(p for p in DOCS.rglob("*.html") if "pruebas" not in p.parts)


@pytest.mark.parametrize("pagina", PAGINAS, ids=lambda p: str(p.relative_to(DOCS)))
def test_enlaces_internos(pagina):
    texto = pagina.read_text(encoding="utf-8")
    for url in re.findall(r'(?:href|src)="([^"]+)"', texto):
        if re.match(r"[a-z]+:", url):
            continue
        ruta, _, ancla = url.partition("#")
        destino = (pagina.parent / ruta).resolve() if ruta else pagina
        assert destino.exists(), f"{url} no existe"
        if ancla:
            assert f'id="{ancla}"' in destino.read_text(encoding="utf-8"), f"falta el ancla {url}"
    assert not re.search(r"<!-- /?(pregunta|animacion|laboratorio)|QZBLOQUE|\$\$", texto)


def test_enlaces_de_los_markdown():
    for md in [*RAIZ.glob("*.md"), *RAIZ.glob("modulos/*/*.md"), *RAIZ.glob("guias/*.md"), *RAIZ.glob("guiados/**/*.md"), *RAIZ.glob("casos/**/*.md")]:
        texto = re.sub(r"```.*?```|`[^`]*`", "", md.read_text(encoding="utf-8"), flags=re.S)
        for url in re.findall(r"\]\(([^)\s]+)\)|(?:src|srcset)=\"([^\"]+)\"", texto):
            url = url[0] or url[1]
            if not re.match(r"[a-z]+:|#", url):
                assert (md.parent / url.split("#")[0]).exists(), f"{md.relative_to(RAIZ)}: {url}"


def test_abrir_la_web_en_local(modulo):
    servidor = modulo("abrir.py").servir()
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    try:
        base = f"http://127.0.0.1:{servidor.server_port}/"
        with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(base + "js/web.js") as r:
            assert r.headers["Content-Type"] == "text/javascript" and b"export" in r.read()
    finally:
        servidor.shutdown()


def test_la_web_esta_al_dia():
    pytest.importorskip("markdown")
    pytest.importorskip("latex2mathml")
    import sys
    sys.path.insert(0, str(RAIZ / "herramientas"))
    import construir_web as w
    for idioma, carpeta in (("es", DOCS), ("en", DOCS / "en")):
        w.idiomas.usar(idioma)
        try:
            todas = w.paginas()
        finally:
            w.idiomas.usar("es")
        for nombre, texto in todas.items():
            actual = (carpeta / nombre).read_text(encoding="utf-8")
            assert actual == texto, f"{idioma}, {nombre}: ejecuta herramientas/construir_web.py"


def test_el_gpt_del_navegador_dice_lo_mismo(modulo, tmp_path):
    """El mismo texto por el GPT de Python y por el de JavaScript."""
    if not shutil.which("node"):
        pytest.skip("hace falta Node")
    guion = tmp_path / "prueba.mjs"
    guion.write_text(f"""
import fs from "fs";
globalThis.fetch = async u => {{ const b = fs.readFileSync(u); return {{ json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length) }}; }};
const m = await import({json.dumps((DOCS / 'js' / 'modelo-gpt.js').as_uri())});
console.log(JSON.stringify([...m.softmax(m.lectura("En un lugar de la ").logits)]));
""", encoding="utf-8")
    js = np.array(json.loads(subprocess.run(["node", guion], capture_output=True, text=True, encoding="utf-8", check=True).stdout))
    t = modulo("modulos/07-transformer/transformer.py")
    modelo, vocab = t.GPT.cargar(RAIZ / "datos" / "gpt-quijote.npz")
    z = modelo(vocab.codificar("En un lugar de la ")[None]).datos[0, -1]
    p = np.exp(z - z.max())
    assert np.abs(js - p / p.sum()).max() < 0.02  # la diferencia es la cuantización a 8 bits
