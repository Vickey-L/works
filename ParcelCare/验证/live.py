"""Run the real local Qwen path against the same UI checks as the offline demo."""
from pathlib import Path
import subprocess
import sys
import threading
from http.server import ThreadingHTTPServer

root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'PC-Agent'))
from server import LOCAL, App, Qwen
import secrets

def main():
    model=Qwen()
    try:
        model.start()
        with ThreadingHTTPServer((LOCAL,0),App) as httpd:
            httpd.host=f'{LOCAL}:{httpd.server_port}'
            httpd.origin='http://'+httpd.host
            httpd.token=secrets.token_urlsafe(32)
            httpd.model=model
            worker=threading.Thread(target=httpd.serve_forever,daemon=True)
            worker.start()
            try:
                phrases="--phrases" in sys.argv
                script="newphrases.cjs" if phrases else "locales.cjs"
                args=[httpd.origin if phrases else httpd.origin+'/']
                if "--repeat" in sys.argv: args.append("--repeat")
                if "--recheck" in sys.argv: args.append("--recheck")
                subprocess.run(['node', str(root/'验证'/script), *args],check=True,timeout=160)
            finally:
                httpd.shutdown()
                worker.join()
    finally:
        model.stop()
if __name__=='__main__':
    main()
