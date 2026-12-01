
import json
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path.home() / "alpha-notes"
ROOT.mkdir(exist_ok=True)
TOKEN = (Path.home() / "alpha-bg" / "alpha-browser-token.txt").read_text().strip()

class Handler(BaseHTTPRequestHandler):
    def headers_out(self, status=200):
        origin = self.headers.get("Origin", "")
        self.send_response(status)
        if origin.startswith("chrome-extension://"):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Alpha-Token")
        self.send_header("Content-Type", "application/json")
        self.end_headers()

    def do_OPTIONS(self):
        self.headers_out()

    def do_POST(self):
        if self.path != "/page":
            self.headers_out(404)
            self.wfile.write(b'{"error":"Not found"}')
            return

        if self.headers.get("X-Alpha-Token") != TOKEN:
            self.headers_out(403)
            self.wfile.write(b'{"error":"Invalid token"}')
            return

        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 1000000:
                raise ValueError("Invalid page size")

            page = json.loads(self.rfile.read(size))
            if not isinstance(page, dict):
                raise ValueError("Invalid page data")

            safe = {
                "title": str(page.get("title", ""))[:500],
                "url": str(page.get("url", ""))[:3000],
                "text": str(page.get("text", ""))[:60000]
            }

            if not safe["url"].startswith(("http://", "https://")):
                raise ValueError("Invalid page URL")

            target = ROOT / "browser-page.json"
            target.write_text(json.dumps(safe, indent=2, ensure_ascii=False))

            print("ALPHA received webpage:", safe["title"], flush=True)
            self.headers_out()
            self.wfile.write(b'{"ok":true}')
        except Exception as e:
            self.headers_out(400)
            self.wfile.write(json.dumps({"error": str(e)}).encode())

    def log_message(self, fmt, *args):
        pass

print("ALPHA Browser Bridge listening on port 8765", flush=True)
ThreadingHTTPServer(("0.0.0.0", 8765), Handler).serve_forever()
