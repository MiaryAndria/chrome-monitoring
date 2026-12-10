"""Serveur de test : sert dist/ + une API factice pour reproduire la page configuration."""
import json
import os
import posixpath
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")

ITEMS = [
    {
        "id": 100 - i,
        "categorie": ["Synchronisation", "Discussion", "Alerte", "IA", "Divers"][i % 5],
        "cle": f"cle_configuration_{i + 1}",
        "valeur": str(10 * (i + 1)),
        "valeur_formatee": str(10 * (i + 1)),
        "date": "2026-12-0%dT10:00:00" % ((i % 9) + 1),
    }
    for i in range(10)
]

USER = {"id": 1, "nom": "Test Admin", "email": "admin@test.local", "id_role": 1}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIST, **kwargs)

    def log_message(self, *args):
        pass

    def _json(self, payload, status=200):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path.startswith("/api/"):
            route = path[4:]
            if route == "/user/me":
                return self._json(USER)
            if route.startswith("/configuration/liste/page"):
                return self._json({
                    "items": ITEMS, "total": 33, "page": 1, "page_size": 10, "total_pages": 4,
                })
            if route.startswith("/configuration/categorie"):
                return self._json([{"categorie": c} for c in ["Synchronisation", "Discussion", "Alerte", "IA", "Divers"]])
            return self._json([])

        # fichiers statiques + repli SPA
        target = os.path.join(DIST, path.lstrip("/"))
        if path != "/" and os.path.isfile(target):
            return super().do_GET()
        self.path = "/index.html"
        return super().do_GET()


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 5055), Handler).serve_forever()
