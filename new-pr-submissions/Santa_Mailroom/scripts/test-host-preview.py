"""Optional browser contract fixture. Run only with the bundled trusted solutions.
Requires Python playwright and Chromium (or PYBE_BROWSER_PATH). Not an upstream
PyBe test, not a server-side arbitrary-code execution service.
"""
from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess,json,re,sys,os
root=Path(__file__).resolve().parent.parent; solutions=json.loads((root/'reference_solutions.json').read_text())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('PYBE_BROWSER_PATH') or None,headless=True,args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1400,'height':900},reduced_motion='reduce');page.set_default_timeout(7000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def worker(payload):
  proc=subprocess.run([sys.executable,str(root/'server.py'),'--worker'],input=json.dumps(payload),text=True,capture_output=True,timeout=4)
  return json.loads(proc.stdout)
 page.expose_function('testPython',worker)
 html=(root/'index.html').read_text();html=re.sub(r'<link[^>]*https://fonts[^>]*>','',html);html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+(root/m.group(1)).read_text()+'</style>',html);html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m.group(1)).read_text().replace('</script','<\\/script')+'</script>',html)
 html=html.replace('<body>','''<body><script>const prefs={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>{if(['mailroomVisited','mailroomLastChapter','mailroomStudio'].includes(k))throw Error('private progress');return prefs[k]??null},setItem:(k,v)=>{if(['mailroomVisited','mailroomLastChapter','mailroomStudio'].includes(k))throw Error('private progress');prefs[k]=String(v)}}});window.fetch=()=>{throw Error('private fetch')};window.hostState={mailroomStudio:JSON.stringify({last:2,stage:4,completed:[],drafts:{2:'import re\\ndigits = []'}})};window.hostWrites=0;window.hostCalls=0;window.MailroomHost={execute:async payload=>{window.hostCalls++;return window.testPython(payload)},readProgress:()=>window.hostState,writeProgress:(id,s)=>{window.hostState=s;window.hostWrites++},cancel:()=>{}};</script>''')
 page.set_content(html,wait_until='domcontentloaded');page.locator('#resumeAdventure').click();assert page.locator('#labCode').input_value()=='import re\ndigits = []';assert page.locator('#progressLabel').is_hidden();print('PASS host progress restored; private progress display hidden',flush=True)
 # Fixed regression snippets, not arbitrary user input. Failed runs must not advance progress.
 page.evaluate('go(0,false);showStage(4,false)')
 for broken in ['found =','found = missing_name','import re\nfound = bool(re.search("[", text))']:
  page.locator('#labCode').fill(broken);page.locator('#labRun').click();page.wait_for_function("!document.querySelector('#labRun').disabled")
  assert page.locator('#labState').inner_text()=='Python error'
  assert page.locator('#labOutput').inner_text().startswith('Python says: ')
  assert page.locator('#labChecks').inner_text()==''
  assert page.evaluate('JSON.parse(hostState.mailroomStudio).completed.length')==0
 page.evaluate('()=>{window.originalExecute=MailroomHost.execute;MailroomHost.execute=async()=>{throw Error("worker offline")}}')
 page.locator('#labCode').fill(solutions[0]);page.locator('#labRun').click();page.wait_for_function("!document.querySelector('#labRun').disabled")
 assert page.locator('#labState').inner_text()=='Python unavailable'
 assert page.evaluate('JSON.parse(hostState.mailroomStudio).completed.length')==0
 page.evaluate('()=>{MailroomHost.execute=window.originalExecute}')
 print('PASS broken learner snippets and unavailable runner cannot award completion',flush=True)
 for i in range(9):
  page.evaluate('(i)=>{go(i,false);showStage(4,false)}',i);page.locator('#labCode').fill(solutions[i]);page.locator('#labRun').click();page.wait_for_function("!document.querySelector('#labRun').disabled");assert page.locator('#labState').inner_text()=='All tests passed',(i,page.locator('#labOutput').inner_text());print('PASS hosted coding mission',i+1,flush=True)
 page.evaluate('go(1,false);showStage(1,false)');page.locator('[data-letter-predict="0"]').click();page.locator('[data-letter-predict="3"]').click();page.locator('#stationSearch').click();page.wait_for_function("document.querySelector('#stationNote').innerText.includes('agrees with Python')");print('PASS hosted letter search',flush=True)
 assert page.evaluate('JSON.parse(hostState.mailroomStudio).completed.length')==9
 assert page.evaluate('hostWrites>0 && hostCalls>=10');assert not errors,errors;print('PASS hosted progress persisted; zero page errors',flush=True);b.close()
