"""Serve the desk and run a refresh when the page asks for one."""

import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import refresh_desk

ROOT = Path(__file__).resolve().parents[1]


class DeskHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):
        if self.path.split("?", 1)[0] != "/api/refresh":
            self.send_error(404)
            return
        try:
            result = refresh_desk.refresh()
            body = json.dumps(result).encode("utf-8")
            status = 200
        except Exception as exc:
            body = json.dumps({"error": str(exc)}).encode("utf-8")
            status = 500
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8766), DeskHandler)
    print("Desk at http://127.0.0.1:8766/")
    server.serve_forever()
