"""Vis nettsiden lokalt slik GitHub Pages viser den: /simuleringer gir simuleringer.html, og /sim/ gir sim/index.html.

Bruk (fra rotmappa, den med index.html):
    python3 bygg/vis.py          åpner http://localhost:8000 i nettleseren
    python3 bygg/vis.py 8080     bruker en annen port

Live Server i VS Code og visning rett fra filene finner ikke sidene, fordi lenkene er skrevet uten .html.
"""
import http.server, io, os, re, sys, webbrowser

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROT, **k)

    def translate_path(self, path):
        sti = super().translate_path(path)
        if not os.path.exists(sti) and os.path.isfile(sti + ".html"):
            return sti + ".html"
        return sti

    def send_head(self):
        """Sender en del av fila når nettleseren ber om det. Uten dette går det ikke an å hoppe i filmer."""
        m = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range", "")); sti = self.translate_path(self.path)
        if not m or not os.path.isfile(sti):
            return super().send_head()
        n = os.path.getsize(sti); fra = int(m[1]); til = min(int(m[2] or n - 1), n - 1)
        if fra > til:
            self.send_error(416); return None
        with open(sti, "rb") as f:
            f.seek(fra); del_ = f.read(til - fra + 1)
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(sti)); self.send_header("Content-Length", str(len(del_)))
        self.send_header("Content-Range", f"bytes {fra}-{til}/{n}"); self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        return io.BytesIO(del_)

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
