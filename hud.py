import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
ST = {"state": "idle", "cpu": 0, "mem": 0, "cloud": True, "plan": [], "log": []}
def hud_log(who, text):
    ST["log"] = (ST["log"] + [{"who": who, "text": text}])[-6:]
def hud_stats():
    try:
        m = {}
        for l in open("/proc/meminfo"):
            k, v = l.split(":", 1)
            m[k] = int(v.split()[0])
        ST["mem"] = round(100 * (1 - m["MemAvailable"] / m["MemTotal"]))
        ST["cpu"] = min(100, round(100 * os.getloadavg()[0] / (os.cpu_count() or 1)))
    except Exception:
        pass
def hud_server():
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass
        def do_GET(self):
            try:
                if self.path.startswith("/status"):
                    hud_stats()
                    body, ctype = json.dumps(ST).encode(), "application/json"
                else:
                    body, ctype = open(os.path.join(HERE, "hud.html"), "rb").read(), "text/html; charset=utf-8"
                self.send_response(200)
                self.send_header("Content-Type", ctype)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(body)
            except Exception:
                pass
    ThreadingHTTPServer(("127.0.0.1", 8765), H).serve_forever()
