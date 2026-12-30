"""Vis nettsiden lokalt slik GitHub Pages viser den: /simuleringer gir simuleringer.html, og /sim/ gir sim/index.html.

Bruk (fra rotmappa, den med index.html):
    python3 bygg/vis.py          åpner http://localhost:8000 i nettleseren
    python3 bygg/vis.py 8080     bruker en annen port

Har du lærerfasiten til Siste dråpe på maskinen, får spillet en fasitknapp når adressen har ?aapne=alt. Fasiten hentes fra
OneDrive og finnes ikke i repoet eller på den publiserte siden. Ligger den et annet sted, settes mappa med miljøvariabelen DRAAPE_FASIT.

Live Server i VS Code og visning rett fra filene finner ikke sidene, fordi lenkene er skrevet uten .html.
"""
import glob, http.server, io, os, re, sys, webbrowser
from urllib.parse import parse_qs, urlsplit

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FASIT = os.environ.get("DRAAPE_FASIT") or next(iter(glob.glob(os.path.expanduser("~/Library/CloudStorage/OneDrive*/Fysikk/Siste dråpe – lærerfasit/kilde"))), "")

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
        url = urlsplit(self.path); fil = re.fullmatch(r"/_fasit/([\w-]+\.(?:mjs|json))", url.path)
        if fil and FASIT and os.path.isfile(os.path.join(FASIT, fil[1])):
            with open(os.path.join(FASIT, fil[1]), "rb") as f:
                return self.send_tekst(f.read(), "text/javascript" if fil[1].endswith("mjs") else "application/json")
        if url.path in ("/spill/siste-draape", "/spill/siste-draape.html") and "alt" in parse_qs(url.query).get("aapne", [""])[0].lower().split(",") and os.path.isfile(os.path.join(FASIT, "spillfasit.mjs")):
            with open(os.path.join(ROT, "spill/siste-draape.html"), "rb") as f:
                return self.send_tekst(f.read().replace(b"</body>", b'<script type="module" src="/_fasit/spillfasit.mjs"></script></body>'), "text/html")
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

    def send_tekst(self, data, type_):
        self.send_response(200); self.send_header("Content-Type", type_ + "; charset=utf-8"); self.send_header("Content-Length", str(len(data))); self.end_headers()
        return io.BytesIO(data)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")   # alltid nyeste versjon mens du jobber
        super().end_headers()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    http.server.ThreadingHTTPServer.request_queue_size = 128   # en side henter over 60 filer. Med 5 i kø mistes noen av dem
    server = http.server.ThreadingHTTPServer(("localhost", port), Handler)
    print(f"Viser {ROT} på http://localhost:{port}  (Ctrl+C for å stoppe)")
    if os.path.isfile(os.path.join(FASIT, "spillfasit.mjs")):
        print(f"Siste dråpe med fasit: http://localhost:{port}/spill/siste-draape?aapne=alt")
    webbrowser.open(f"http://localhost:{port}/")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
