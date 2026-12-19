"""Targeted keyboard-only walkthrough using the same trusted CPython fixture.
Not a screen-reader or WCAG conformance audit. Requires Playwright and Chromium.
"""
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
    def focused(selector): return page.evaluate('(s)=>document.activeElement.matches(s)',selector)
    def reach(selector):
        for _ in range(100):
            if focused(selector): return
            page.keyboard.press('Tab')
        raise AssertionError(f'Not reachable by Tab: {selector}')
    def activate(selector):
        reach(selector);page.keyboard.press('Enter')
    reach('.skip-link');page.keyboard.press('Enter');assert focused('#welcome')
    activate('#startAdventure');assert focused('#title')
    print('PASS welcome skip link and keyboard start',flush=True)
    activate('[data-stage="1"]')
    reach('#chapterPicker');page.keyboard.press('Home');page.keyboard.press('ArrowDown');page.keyboard.press('Enter')
    assert page.locator('#chapterPicker').input_value()=='1'
    activate('[data-stage="1"]')
    activate('[data-letter-predict="0"]');activate('[data-letter-predict="3"]');activate('#stationSearch')
    page.wait_for_function("document.querySelector('#stationNote').innerText.includes('agrees with Python')")
    print('PASS keyboard chapter selection, stage and letter predictions',flush=True)
    activate('[data-stage="4"]');reach('#labCode')
    page.keyboard.press('Control+Home');before=page.locator('#labCode').input_value();page.keyboard.press('Alt+i');assert page.locator('#labCode').input_value()!=before
    page.keyboard.press('Tab');assert focused('#labRun'),page.evaluate('document.activeElement.outerHTML')
    page.keyboard.press('Shift+Tab');assert focused('#labCode')
    page.keyboard.press('Control+a');page.keyboard.insert_text(json.loads((root/'reference_solutions.json').read_text())[1]);page.keyboard.press('Control+Enter')
    page.wait_for_function("document.querySelector('#labState').innerText==='All tests passed'")
    print('PASS editor indentation, Tab/Shift+Tab exit and keyboard code submission',flush=True)
    reach('#chapterPicker');page.keyboard.press('End');page.keyboard.press('Enter');assert page.locator('#chapterPicker').input_value()=='8'
    activate('[data-stage="1"]')
    for i in range(5):
        activate(f'[data-open-letter="{i}"]');activate(f'.review-desk [data-review="{str(i==4).lower()}"]')
    activate('#batchRun');page.wait_for_function("document.querySelector('#batchManifest').innerText.includes('practice sleigh is ready')")
    activate('#flightDemo');print('PASS keyboard letter review and practice flight',flush=True)
    assert not errors,errors
    browser.close()
