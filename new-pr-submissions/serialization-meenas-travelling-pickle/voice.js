/* Shared voice player. One audio element, so two voices can never overlap. Clips are listed in audio-manifest.js. */
window.Voice=(()=>{const au=new Audio();au.preload='auto';
const set={auto:true,muted:false,volume:1};
try{Object.assign(set,JSON.parse(localStorage.getItem('storyVoice'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('storyVoice',JSON.stringify(set))}catch(e){}};
let run=0,wait=0,cur=null;
const el=(t,c,x='')=>{const e=document.createElement(t);e.className=c;e.textContent=x;return e};
document.head.append(el('style','',`.voice-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px;font-size:13px}.voice-bar input[type=range]{width:90px}
.voice-status{width:100%;min-height:18px}.talking svg{animation:talk .45s ease-in-out infinite alternate}@keyframes talk{to{transform:translateY(-5px) scale(1.025)}}
.speaking-now{box-shadow:0 0 0 3px var(--rose,#b86f67);border-radius:12px}.listener{width:110px;margin:8px auto 0;text-align:center;font-size:12px}.listener svg{width:100%;height:auto}
@media(prefers-reduced-motion:reduce){.talking svg{animation:none}}`));
const reaction={shocked:'shocked',laughing:'laughing',confused:'thoughtful',frustrated:'confused',excited:'happy',happy:'happy',thoughtful:'thoughtful'};
function stop(){run++;clearTimeout(wait);au.pause();au.onended=au.onerror=au.ontimeupdate=null;if(cur)cur.reset()}
function scene(sc,ui){stop();
 const text=ui.left.querySelector('.dialogue-text'),card=ui.left.querySelector('.dialogue-card'),note=ui.left.querySelector('.narration');
 let ear=null;
 if(sc.companion){ear=el('div','listener');const face=el('div','');window.CharacterFrame.renderPortrait(face,sc.companion,reaction[sc.mood]||'thoughtful',sc.palette==='sage'?'ochre':'sage');ear.append(face,el('div','',sc.companion+' is listening'));ui.frame.append(ear)}
 const clips=[];if(sc.narration)clips.push({who:'Narrator',line:sc.narration,box:note});clips.push({who:sc.speaker,line:sc.dialogue,box:card});
 let i=0,waiting=false;const bar=el('div','voice-bar'),status=el('span','voice-status');status.setAttribute('aria-live','polite');
 const btn=(t,f)=>{const b=el('button','btn',t);b.type='button';b.onclick=f;bar.append(b);return b};
 const reset=()=>{text.textContent=sc.dialogue;ui.frame.classList.remove('talking');card.classList.remove('speaking-now');if(note)note.classList.remove('speaking-now')};
 cur={reset};
 function play(){const c=clips[i],src=window.AUDIO[c.who+'|'+c.line],mine=++run;clearTimeout(wait);waiting=false;reset();
  if(!src){status.textContent='Audio is missing for this line. You can still read it.';return}
  status.textContent='Loading voice…';au.src=src;au.muted=set.muted;au.volume=set.volume;
  const speaking=c.who===sc.speaker,words=c.line.split(' ');
  au.ontimeupdate=()=>{if(mine===run&&speaking&&au.duration)text.textContent=words.slice(0,Math.ceil(words.length*Math.min(1,au.currentTime/(au.duration*.92)))).join(' ')};
  au.onerror=()=>{if(mine===run){reset();status.textContent='This clip could not be played.'}};
  au.onended=()=>{if(mine!==run)return;reset();status.textContent='';
   if(++i<clips.length){wait=setTimeout(play,350);return}
   i=0;pp.textContent='▶ Play';
   if(set.auto&&!sc.decision&&!ui.last)wait=setTimeout(()=>ui.next(),900);else if(sc.decision)status.textContent='Choose an answer, then go to the next scene.'};
  if(speaking)text.textContent='';
  au.play().then(()=>{if(mine!==run)return;status.textContent=c.who+' is speaking';pp.textContent='❚❚ Pause';c.box.classList.add('speaking-now');if(speaking)ui.frame.classList.add('talking')})
  .catch(()=>{if(mine===run){reset();pp.textContent='▶ Play';status.textContent='Tap Play to hear this scene.'}})}
 const pp=btn('▶ Play',()=>{if(!au.paused){au.pause();clearTimeout(wait);pp.textContent='▶ Play';ui.frame.classList.remove('talking');status.textContent='Paused'}
  else if(au.src&&au.currentTime>0&&!au.ended&&!waiting){au.play();pp.textContent='❚❚ Pause';if(i===clips.length-1)ui.frame.classList.add('talking');status.textContent=clips[i].who+' is speaking'}else play()});
 btn('↺ Replay voice',()=>{i=0;play()});
 const m=btn(set.muted?'🔇 Unmute':'🔊 Mute',()=>{set.muted=au.muted=!set.muted;m.textContent=set.muted?'🔇 Unmute':'🔊 Mute';save()});
 const vol=el('input','');vol.type='range';vol.min=0;vol.max=1;vol.step=.05;vol.value=set.volume;vol.setAttribute('aria-label','Volume');vol.oninput=()=>{set.volume=au.volume=+vol.value;save()};
 const lab=el('label','',' Auto-play'),box=el('input','');box.type='checkbox';box.checked=set.auto;box.onchange=()=>{set.auto=box.checked;save()};lab.prepend(box);
 bar.append(vol,lab,status);ui.left.append(bar);
 if(set.auto)play()}
return{scene,stop}})();
