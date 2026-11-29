"""Pont local entre Google Flow et le disque, pour générer les visuels du catalogue.

- GET  /<slug>.jpg          : sert les photos de flacons préparées (dossier source)
- GET  /prompts.json        : sert docs/flow/prompts-catalogue.json si copié dans le dossier source
- POST /save/<nom>.png      : enregistre une image générée dans le dossier de sortie

En-têtes CORS + Private Network Access pour qu'une page https://flow.google.com
puisse dialoguer avec 127.0.0.1.

Usage : python scripts/flow-assets-server.py <dossier_source> [port] [dossier_sortie]
"""
import os
import re
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

OUT_DIR = 'C:/tmp/flow-out'


class CorsHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Private-Network', 'true')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.end_headers()

    def do_POST(self):
        m = re.fullmatch(r'/save/([A-Za-z0-9._-]+\.(png|jpg|webp))', self.path)
        if not m:
            self.send_response(400)
            self.end_headers()
            return
        length = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(length)
        os.makedirs(OUT_DIR, exist_ok=True)
        with open(os.path.join(OUT_DIR, m.group(1)), 'wb') as f:
            f.write(data)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'ok')


if __name__ == '__main__':
    folder = sys.argv[1]
    port = int(sys.argv[2]) if len(sys.argv) > 2 else 8765
    if len(sys.argv) > 3:
        OUT_DIR = sys.argv[3]
    ThreadingHTTPServer(('127.0.0.1', port), partial(CorsHandler, directory=folder)).serve_forever()
