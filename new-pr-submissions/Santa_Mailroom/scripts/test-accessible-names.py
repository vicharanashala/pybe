"""Automated accessible-name check of exposed standard controls in Chromium. Not an assistive technology audit."""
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
    cdp=page.context.new_cdp_session(page)
    failures=[]
    for i in range(9):
        for stage in (0,1,2,3,4):
            page.evaluate('([i,s])=>{startAdventure(i);showStage(s,false)}',[i,stage])
            nodes=cdp.send('Accessibility.getFullAXTree')['nodes']
            missing=[(n.get('role',{}).get('value'),n.get('backendDOMNodeId')) for n in nodes if not n.get('ignored') and n.get('role',{}).get('value') in ('button','textbox','combobox','checkbox','link','spinbutton','slider') and not n.get('name',{}).get('value')]
            if missing:
                failures.extend((i+1,stage,role,bid) for role,bid in missing)
                for role,bid in missing:
                    try:
                        obj=cdp.send('DOM.resolveNode',{'backendNodeId':bid})['object']['objectId']; markup=cdp.send('Runtime.callFunctionOn',{'objectId':obj,'functionDeclaration':'function(){return this.outerHTML.slice(0,400)}','returnByValue':True})['result']['value'];print(i+1,stage,role,markup,flush=True)
                    except Exception: pass
    assert not failures, failures
    assert not errors, errors
    print("PASS accessible names for exposed standard controls across 45 chapter/stage views")
    browser.close()
