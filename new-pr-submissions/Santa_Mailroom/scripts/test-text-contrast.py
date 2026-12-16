"""Partial contrast check: visible HTML text with opaque solid backgrounds only. Does not assess SVG, gradients, images, or all interaction states."""
from pathlib import Path
import json, os, re, subprocess, sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('PYBE_BROWSER_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce'); page.set_default_timeout(7000)
    errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
    def worker(payload):
        result=subprocess.run([sys.executable,str(root/'server.py'),'--worker'],input=json.dumps(payload),text=True,capture_output=True,timeout=4)
        return json.loads(result.stdout)
    page.expose_function('testPython',worker)
    html=(root/'index.html').read_text()
    html=re.sub(r'<link[^>]*https://fonts[^>]*>','',html)
    html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text()+'</style>',html)
    html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+(root/m.group(1)).read_text().replace('</script','<\\/script')+'</script>',html)
    html=html.replace('<body>','''<body><script>const prefs={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>prefs[k]??null,setItem:(k,v)=>{prefs[k]=String(v)}}});window.fetch=async(u,o)=>({ok:true,json:()=>window.testPython(JSON.parse(o.body))});</script>''')
    page.set_content(html,wait_until='domcontentloaded')
    contrast = r"""() => {
      const rgb=s=>{const a=s.match(/[\d.]+/g);return a&&a.length>=3?a.map(Number):null};
      const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((v,x,i)=>v+x*[.2126,.7152,.0722][i],0);
      let out=[];
      for(const e of document.querySelectorAll('body *')){
        if(e instanceof SVGElement||e.closest('svg')||!e.getClientRects().length||!Array.from(e.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))continue;
        const c=getComputedStyle(e);if(c.visibility!=='visible'||e.closest('[disabled]'))continue;
        let back=null,invalid=false;for(let a=e;a;a=a.parentElement){let t=getComputedStyle(a),v=rgb(t.backgroundColor);if(Number(t.opacity)<1||t.backgroundImage!=='none'){invalid=true;break;}if(v&& (v.length===3||v[3]===1)){back=v;break;}if(v&&v[3]>0){invalid=true;break;}}
        const f=rgb(c.color);if(invalid||!back||!f||f.length>3&&f[3]!==1)continue;
        let r=(Math.max(lum(f),lum(back))+.05)/(Math.min(lum(f),lum(back))+.05);let big=parseFloat(c.fontSize)>=24||parseFloat(c.fontSize)>=18.67&&Number(c.fontWeight)>=700;
        if(r<(big?3:4.5))out.push({color:c.color,background:back.slice(0,3).join(','),ratio:r.toFixed(2),selector:e.tagName+'.'+e.className,text:e.textContent.trim().slice(0,65)});
      }return out;
    }"""
    seen={}
    def check():
        for a in page.evaluate(contrast):seen[(a['color'],a['background'],a['selector'])]=a
    check()
    for i in range(9):
        for st in range(5):
            page.evaluate('([i,s])=>{startAdventure(i);showStage(s,false)}',[i,st]);check()
    assert not seen, json.dumps(list(seen.values()),indent=2)
    assert not errors, errors
    print("PASS sampled solid-background HTML text contrast across welcome and 45 chapter/stage views")
    browser.close()
