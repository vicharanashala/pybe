"""Local, standard-library-only runner. Executes only regex operations, not arbitrary code."""
import json, re, sys, subprocess, itertools
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
ROOT = Path(__file__).resolve().parent

from request_router import evaluate_request

if len(sys.argv)>1 and sys.argv[1]=='--worker':
    try:
        data=json.load(sys.stdin)
        result=evaluate_request(data)
        print(json.dumps(result,ensure_ascii=False,default=str))
    except (re.error, ValueError, TypeError, IndexError) as e: print(json.dumps({'error':str(e)}))
    sys.exit()

class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path != '/api/regex': self.send_error(404); return
        try:
            n=int(self.headers.get('Content-Length','0'))
            if n>50000: raise ValueError('Input too large')
            data=json.loads(self.rfile.read(n))
            proc=subprocess.run([sys.executable,str(ROOT/'server.py'),'--worker'],input=json.dumps(data),text=True,capture_output=True,timeout=2)
            result=json.loads(proc.stdout) if proc.returncode==0 else {'error':'Python could not complete this operation.'}
        except subprocess.TimeoutExpired: result={'error':'Pattern took too long. Try a simpler expression.'}
        except Exception as e: result={'error':str(e)}
        if isinstance(result,dict) and 'error' in result:
            result['passed']=False
        body=json.dumps(result,ensure_ascii=False).encode('utf-8'); self.send_response(200); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length',str(len(body))); self.end_headers(); self.wfile.write(body)

if __name__=='__main__':
    port=int(sys.argv[1]) if len(sys.argv)>1 else 5174
    print(f"Santa's Christmas Mailroom: http://localhost:{port}")
    ThreadingHTTPServer(('127.0.0.1',port),partial(Handler,directory=str(ROOT))).serve_forever()
