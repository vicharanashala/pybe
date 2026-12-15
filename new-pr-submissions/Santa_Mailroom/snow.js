/* Decorative CSS animation; no network calls and no per-frame JavaScript. */
(() => {
 const layer=document.getElementById('starSnow'), toggle=document.getElementById('snowToggle'), status=document.getElementById('snowStatus');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let preference=null;
 try {let s=localStorage.getItem('mailroomStarSnow');if(s==='on'||s==='off')preference=s;}catch(_){}
 let enabled=preference===null?!reduced.matches:preference==='on';
 const f=document.createDocumentFragment();
 for(let i=0;i<48;i++){
  const depth=i%3, duration=[23,19,16][depth]+(i*7%9), flake=document.createElement('span');
  flake.className=`star-flake depth-${depth}`;
  flake.style.cssText=`--x:${(i*37.73+4)%100}%;--size:${[8,12,17][depth]}px;--duration:${duration}s;--delay:-${(i*3.81)%duration}s;--wind:${(i%2?1:-1)*(18+(i*17)%48)}px;--angle:${(i*31)%160-80}deg`;
  flake.innerHTML='<svg viewBox="0 0 24 24" focusable="false"><use href="#snow-star"/></svg>';f.appendChild(flake);
 }
 layer.appendChild(f);
 function apply(){document.body.classList.toggle('snow-disabled',!enabled);document.body.classList.toggle('snow-opt-in',enabled&&preference==='on');layer.hidden=!enabled;toggle.setAttribute('aria-pressed',String(enabled));status.textContent=enabled?'On':'Off';toggle.title=enabled?'Turn star snowfall off':'Turn star snowfall on';}
 toggle.addEventListener('click',()=>{enabled=!enabled;preference=enabled?'on':'off';try{localStorage.setItem('mailroomStarSnow',preference)}catch(_){}apply()});
 reduced.addEventListener('change',()=>{if(preference===null){enabled=!reduced.matches;apply()}});apply();
})();
