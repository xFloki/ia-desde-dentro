"""Abre la web del curso en tu navegador, sin internet. Con doble clic, o con: python abrir.py"""

import functools
import http.server
import sys
import threading
import webbrowser
from pathlib import Path


class Servidor(http.server.SimpleHTTPRequestHandler):
    # En algunos Windows, Python sirve los .js como texto y el navegador no los ejecuta.
    extensions_map = http.server.SimpleHTTPRequestHandler.extensions_map | {
        ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
        ".json": "application/json", ".woff2": "font/woff2"}

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")  # que un cambio se vea al recargar
        super().end_headers()

    def log_message(self, *_):
        pass


def servir(puerto=0):
    """Solo se ve desde este ordenador. Con puerto 0, el sistema elige uno libre."""
    carpeta = Path(__file__).resolve().parent / "docs"
    return http.server.ThreadingHTTPServer(("127.0.0.1", puerto), functools.partial(Servidor, directory=str(carpeta)))


if __name__ == "__main__":
    if sys.stdout:  # en Windows, para que la salida se pueda guardar en un archivo con sus tildes y símbolos
        sys.stdout.reconfigure(encoding="utf-8")
    try:
        servidor = servir(8000)
    except OSError:  # el 8000 está ocupado
        servidor = servir()
    direccion = f"http://localhost:{servidor.server_port}"
    print(f"La web está en {direccion}\nPara cerrarla, pulsa Ctrl+C o cierra esta ventana.")
    threading.Timer(0.5, webbrowser.open, [direccion]).start()
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        pass
