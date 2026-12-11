# Serveur local sans cache (pour tester beta/ : les modules JS sont rechargés à chaque fois).
import http.server, functools, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8788
http.server.ThreadingHTTPServer(('', port), functools.partial(H, directory='/Users/thomasmoreau/Desktop/Claude/Paletom')).serve_forever()
