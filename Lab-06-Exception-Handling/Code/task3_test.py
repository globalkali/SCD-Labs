import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/joke":
            body = b'{"setup": "Why do programmers prefer dark mode?", "punchline": "Because light attracts bugs."}'
            self.send_response(200)
        elif self.path == "/slow":
            time.sleep(3)  # longer than the 2 second timeout
            body = b"{}"
            self.send_response(200)
        elif self.path == "/badjson":
            body = b"this is not json"
            self.send_response(200)
        else:
            body = b"server error"
            self.send_response(500)
        try:
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # the client gave up waiting (timeout)

    def log_message(self, *args):
        pass  # keep the output clean


server = HTTPServer(("127.0.0.1", 8000), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = "http://127.0.0.1:8000"
tests = [("1) Valid JSON", "/joke"), ("2) Timeout", "/slow"),
         ("3) Invalid JSON", "/badjson"), ("4) HTTP status error", "/error")]
for title, path in tests:
    print(title)
    print(safe_fetch(base + path))
print("5) Connection error")
print(safe_fetch("http://127.0.0.1:9/nothing"))  # nothing listens on port 9
server.shutdown()
