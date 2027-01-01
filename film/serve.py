import http.server,socketserver,os
os.chdir('/home/claude/film')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def end_headers(self):self.send_header('Cache-Control','no-store');self.send_header('Access-Control-Allow-Origin','*');super().end_headers()
class S(socketserver.ThreadingMixIn,http.server.HTTPServer):daemon_threads=True;allow_reuse_address=True
S(('127.0.0.1',8790),H).serve_forever()
