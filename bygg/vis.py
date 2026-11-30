"""Vis nettsiden lokalt slik GitHub Pages viser den: /simuleringer gir simuleringer.html, og /sim/ gir sim/index.html.

Bruk (fra rotmappa, den med index.html):
    python3 bygg/vis.py          åpner http://localhost:8000 i nettleseren
    python3 bygg/vis.py 8080     bruker en annen port

Live Server i VS Code og visning rett fra filene finner ikke sidene, fordi lenkene er skrevet uten .html.
"""
import http.server, os, sys, webbrowser

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROT, **k)

    def translate_path(self, path):
        sti = super().translate_path(path)
        if not os.path.exists(sti) and os.path.isfile(sti + ".html"):
            return sti + ".html"
        return sti

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")   # alltid nyeste versjon mens du jobber
        super().end_headers()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = http.server.ThreadingHTTPServer(("localhost", port), Handler)
    print(f"Viser {ROT} på http://localhost:{port}  (Ctrl+C for å stoppe)")
    webbrowser.open(f"http://localhost:{port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
