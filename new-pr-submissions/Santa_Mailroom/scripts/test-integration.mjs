import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import vm from 'node:vm';
import {createExecutor,MODULES} from '../integration/shared-python.mjs';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const sources=Object.fromEntries(MODULES.map(n=>[n,read(n+'.py')]));
const python=(process.platform==='win32'?[['py','-3'],['python'],['python3']]:[['python3'],['python']]).find(([cmd,...prefix])=>spawnSync(cmd,[...prefix,'-c','import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)'],{stdio:'ignore',timeout:5000}).status===0);
if(!python)throw Error('Python 3.10+ required for trusted fixture tests.');
// Trusted fixture runner only. Not exposed as a service or a learner execution route.
const run=async program=>{const [cmd,...prefix]=python;const p=spawnSync(cmd,[...prefix,'-c',program],{encoding:'utf8',timeout:5000,maxBuffer:1024*1024});assert.equal(p.status,0,p.stderr||String(p.error));return {stdout:p.stdout};};
const execute=createExecutor(run,sources);
const solutions=JSON.parse(read('reference_solutions.json'));
test('all nine authored missions use the shared-runner request boundary',async()=>{for(let chapter=0;chapter<solutions.length;chapter++){const result=await execute({op:'code',chapter,code:solutions[chapter]});assert.equal(result.passed,true,JSON.stringify(result));}});
test('activity requests preserve literal matching, Unicode positions and Python errors',async()=>{const r=await execute({op:'letter_search',letters:['A C++ book','A C book'],word:'C++'});assert.equal(r.count,1);assert.deepEqual(r.letters[0].span,[2,5]);const u=await execute({op:'find',text:'😀٣',pattern:'\\d'});assert.deepEqual(u.spans,[[1,2]]);assert.ok((await execute({op:'find',text:'abc',pattern:'['})).error);});
test('shared adapter rejects unsupported learner syntax and accepts a guided alternative',async()=>{
 assert.equal((await execute({op:'code',chapter:0,code:'found=True'})).passed,false);
 assert.ok((await execute({op:'code',chapter:2,code:'digits=[m.group() for m in re.finditer(r"\\d", text)]'})).error);
 assert.ok((await execute({op:'code',chapter:0,code:'import math'})).error);
 assert.equal((await execute({op:'code',chapter:2,code:'import re\ndigits=[]\nfor m in re.finditer(r"\\d", text):\n    digits.append(m.group())'})).passed,true);
});
test('host progress and runtime do not touch private fetch/localStorage',async()=>{let writes=[];const window={MailroomHost:{execute,readProgress:id=>{assert.equal(id,'regex-santas-christmas-mailroom');return {mailroomLastChapter:'4'}},writeProgress:(id,snapshot)=>writes.push([id,snapshot])}};vm.runInNewContext(read('runtime-adapter.js'),{window,fetch:()=>{throw Error('HTTP forbidden')},localStorage:{getItem(){throw Error('private progress forbidden')},setItem(){throw Error('private progress forbidden')}}});assert.equal(window.MailroomRuntime.mode,'host');assert.equal(window.MailroomProgress.getItem('mailroomLastChapter'),'4');window.MailroomProgress.setItem('mailroomLastChapter','5');assert.equal(writes[0][1].mailroomLastChapter,'5');assert.equal((await window.MailroomRuntime.execute({op:'find',text:'a9',pattern:'[0-9]'})).matches[0],'9');assert.throws(()=>window.MailroomProgress.setItem('unknown','x'));});
test('incomplete host configuration fails closed instead of running a private backend',()=>{assert.throws(()=>vm.runInNewContext(read('runtime-adapter.js'),{window:{MailroomHost:{execute}}}),/must provide/);});
test('standalone path keeps existing local transport and persistence',async()=>{const window={};const state=new Map();let posted;vm.runInNewContext(read('runtime-adapter.js'),{window,localStorage:{getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,v)},fetch:async(url,req)=>{posted=[url,JSON.parse(req.body)];return {ok:true,json:async()=>({matches:['9']})}}});window.MailroomProgress.setItem('mailroomLastChapter','2');assert.equal(window.MailroomProgress.getItem('mailroomLastChapter'),'2');await window.MailroomRuntime.execute({op:'find'});assert.equal(posted[0],'/api/regex');});
test('authored export covers every stage and final reference solutions',()=>{const data=JSON.parse(read('integration/authored-lessons.json'));assert.equal(data.chapters.length,9);assert.equal(data.stages.length,5);for(const [i,ch] of data.chapters.entries()){assert.equal(ch.coding.answer,solutions[i]);assert.ok(ch.story&&ch.activity&&ch.example&&ch.general&&ch.coding.starter&&ch.coding.hints.length&&ch.reflection.length&&ch.transfer.length);}});

test('malformed progress snapshots are bounded and normalized',()=>{const window={MailroomHost:{execute,readProgress:()=>({mailroomVisited:'[0,0,9,-1,"1",2]',mailroomLastChapter:'NaN',mailroomStudio:JSON.stringify({last:99,stage:-1,completed:'no',drafts:{0:'x'.repeat(7000),8:'good',9:'no'}})}),writeProgress(){}}};vm.runInNewContext(read('runtime-adapter.js'),{window});assert.deepEqual(JSON.parse(window.MailroomProgress.getItem('mailroomVisited')),[0,2]);assert.equal(window.MailroomProgress.getItem('mailroomLastChapter'),'0');const saved=JSON.parse(window.MailroomProgress.getItem('mailroomStudio'));assert.equal(saved.last,0);assert.equal(saved.stage,0);assert.deepEqual(saved.completed,[]);assert.equal(saved.drafts[0].length,6000);assert.equal(saved.drafts[8],'good');assert.equal(saved.drafts[9],undefined);});
test('failed progress persistence does not poison in-memory snapshot',()=>{const window={MailroomHost:{execute,readProgress:()=>({mailroomLastChapter:'2'}),writeProgress(){throw Error('save failed')}}};vm.runInNewContext(read('runtime-adapter.js'),{window});assert.throws(()=>window.MailroomProgress.setItem('mailroomLastChapter','3'),/save failed/);assert.equal(window.MailroomProgress.getItem('mailroomLastChapter'),'2');});
test('host cancellation rejects old request and ignores late reply',async()=>{let complete,cancelled=0;const window={MailroomHost:{execute:()=>new Promise(r=>complete=r),cancel:()=>cancelled++,readProgress:()=>({}),writeProgress(){}}};vm.runInNewContext(read('runtime-adapter.js'),{window});const run=window.MailroomRuntime.execute({op:'find'});await Promise.resolve();await assert.rejects(window.MailroomRuntime.execute({op:'find'}),/already running/);window.MailroomRuntime.cancel();await assert.rejects(run,/cancelled/);assert.equal(cancelled,1);complete({matches:['old']});window.MailroomHost.execute=async()=>({matches:['new']});assert.equal((await window.MailroomRuntime.execute({op:'find'})).matches[0],'new');});

 test('no private full-Python worker remains in the shipped execution UI',()=>{
   assert.throws(()=>read('python-worker.js'),/ENOENT/);
   assert.throws(()=>read('browser_lab.py'),/ENOENT/);
   assert.doesNotMatch(read('final.js'),/new Worker|mailroomPythonMode|Pyodide/);
   assert.deepEqual(MODULES,['postal_rules','regex_core','code_lab','request_router']);
 });

// Catch executable unittest examples that name files no longer in the package.
test('documented explicit Python test modules exist',()=>{
 for(const file of ['README.md','DEVELOPMENT_HISTORY.md','REVIEW_STATUS.md','SECURITY_REVIEW.md','SUBMISSION_CHECKLIST.md','PYBE_HANDOFF.md','integration/README.md']){
  for(const line of read(file).split('\n')){
   if(!/python(?:3)? -m unittest\b/.test(line))continue;
   for(const [,name] of line.matchAll(/\b(test_[a-zA-Z0-9_]+)\b/g)){
    assert.doesNotThrow(()=>read(name+'.py'),`${file}: missing test module ${name}`);
   }
  }
 }
});

// Broken code must not be replaced by an example result or awarded completion.
test('broken learner code remains an error through the shared runner',async()=>{
 for(const code of ['found =','found = missing_name','import re\nfound = bool(re.search("[", text))']){
  const result=await execute({op:'code',chapter:0,code});
  assert.ok(result.error);assert.equal(result.passed,false);
 }
});
test('host errors never trigger local fallback or synthetic passes',async()=>{
 let calls=0;
 const window={MailroomHost:{execute:async()=>{calls++;return {error:'SyntaxError: invalid syntax',passed:true}},readProgress:()=>({}),writeProgress(){}}};
 vm.runInNewContext(read('runtime-adapter.js'),{window,fetch:()=>{throw Error('unexpected fallback')}});
 const payload={op:'code',chapter:0,code:'found ='};
 assert.equal((await window.MailroomRuntime.execute(payload)).passed,false);
 window.MailroomHost.execute=async()=>{calls++;throw Error('worker unavailable')};
 await assert.rejects(window.MailroomRuntime.execute(payload),/Python unavailable/);
 window.MailroomHost.execute=async()=>({passed:true,checks:[]});
 await assert.rejects(window.MailroomRuntime.execute(payload),/invalid assessment/);
 assert.equal(calls,2);
});
test('offline or invalid local responses never simulate a pass',async()=>{
 const window={};let calls=0;
 vm.runInNewContext(read('runtime-adapter.js'),{window,fetch:async()=>{calls++;throw Error('offline')}});
 await assert.rejects(window.MailroomRuntime.execute({op:'code',chapter:0,code:'found ='}),/Python unavailable/);
 assert.equal(calls,1);
});
