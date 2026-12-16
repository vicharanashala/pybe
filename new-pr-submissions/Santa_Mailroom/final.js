/* Guided workshop and direct keyboard-accessible sorting. */
(()=>{
 const baseRuntime=window.MailroomRuntime;
 window.runMailroomCode=data=>baseRuntime.execute(data);
 function installEngine(){
   const editor=document.querySelector('.lab-editor');
   if(!editor||document.querySelector('#engineNote'))return;
   const box=document.createElement('div');box.className='engine-panel';
   const label=document.createElement('strong');label.textContent=baseRuntime.mode==='host'?'Host-guided Python':'Guided Python workshop';
   const note=document.createElement('p');note.id='engineNote';note.setAttribute('role','status');
   note.textContent='Supports assignments, if/for, print and common re operations. Arbitrary Python execution is not offered in this intake candidate.';
   box.append(label,note);editor.before(box);
   if(baseRuntime.mode==='host')document.querySelector('#labReset')?.addEventListener('click',()=>baseRuntime.cancel(),{capture:true});
   const help=document.querySelector('.lab-help p');if(help)help.textContent='Use the guided Python subset and fictional data. Functions and comprehensions are not supported in this workshop.';
 }
 const prevLesson=lesson;lesson=function(){prevLesson();installEngine();};
 const prevStage=showStage;showStage=function(i,scroll=true){prevStage(i,scroll);if(i===4)installEngine();if(i===1&&ch===3)installTiles();};
 function installTiles(){const scene=document.querySelector('#scene'),source=document.querySelector('#sortChallenge');if(!scene||!source)return;scene.querySelector('.scene-tiles')?.remove();let layer=document.createElement('div');layer.className='scene-tiles';layer.setAttribute('aria-label','Select uppercase characters on the conveyor');scene.append(layer);const direction=document.querySelector('#station .scene-direction');if(direction)direction.textContent='Select uppercase tiles on the conveyor (or use the larger controls on small screens), then check your sorting.';function draw(){layer.replaceChildren();for(const item of source.querySelectorAll('[data-tile]')){const b=document.createElement('button');b.type='button';b.textContent=item.textContent;b.setAttribute('aria-label',item.getAttribute('aria-label'));b.setAttribute('aria-pressed',item.getAttribute('aria-pressed'));b.onclick=()=>{item.click();b.setAttribute('aria-pressed',item.getAttribute('aria-pressed'));};layer.append(b);}}draw();let obs=new MutationObserver(()=>{if(!layer.isConnected){obs.disconnect();return;}const a=[...source.querySelectorAll('[data-tile]')];const b=[...layer.children];if(a.length!==b.length||a.some((v,i)=>v.textContent!==b[i].textContent))draw();else a.forEach((v,i)=>b[i].setAttribute('aria-pressed',v.getAttribute('aria-pressed')));});obs.observe(source,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});}
 const prevWork=work;work=function(){prevWork();if(ch===3)installTiles();};
 const oldGo=go;go=function(i,scroll=true){if(baseRuntime.mode==='host')baseRuntime.cancel();oldGo(i,scroll);};
 // Meaningful chapter-specific visual actions are paired with the native controls.
 installEngine();if(ch===3)installTiles();
})();
