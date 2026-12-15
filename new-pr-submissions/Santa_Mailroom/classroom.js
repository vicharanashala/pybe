/* Keep the illustrated scene and native controls synchronized. */
(()=>{
 const q=s=>document.querySelector(s);
 function decorate(){
  const top=q('.scene-top');if(!top)return;
  top.querySelector('.replay-arrival')?.remove();
  if(ch===0){const replay=document.createElement('button');replay.type='button';replay.className='replay-arrival';replay.textContent='Replay arrival';replay.onclick=()=>{const a=q('.depot-drive'),b=q('.depot-santa-arrival');if(!a||!b)return;for(const n of [a,b]){n.style.animation='none';void n.getBoundingClientRect();n.style.animation='';}for(const n of [...a.querySelectorAll('*'),...b.querySelectorAll('*')]){if(getComputedStyle(n).animationName!=='none'){n.style.animation='none';void n.getBoundingClientRect();n.style.animation='';}}};top.append(replay);}
  if(ch===8){[...document.querySelectorAll('.scene-action')].find(b=>b.textContent==='Review mailbag')?.remove();const flight=q('#flightDemo'),action=[...document.querySelectorAll('.scene-action')].find(b=>b.textContent==='Launch practice sleigh');if(action&&flight){action.dataset.action='launch';if(action.dataset.bound)return;action.dataset.bound='true';action.disabled=flight.disabled;const o=new MutationObserver(()=>{if(!action.isConnected){o.disconnect();return;}action.disabled=flight.disabled;});o.observe(flight,{attributes:true,attributeFilter:['disabled']});}}
 }
 const old=go;go=function(i,scroll=true){old(i,scroll);decorate()};
 const oldStage=showStage;showStage=function(i,scroll=true){oldStage(i,scroll);decorate()};
 decorate();
})();
