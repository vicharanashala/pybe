/* Keyboard and programmatic focus support for stage/route changes. */
(() => {
 const q=s=>document.querySelector(s);
 const welcome=q('#welcome'); welcome.tabIndex=-1;
 const focusHeading=()=>{const h=q('#title');h.tabIndex=-1;h.focus({preventScroll:true});};
 q('.skip-link').addEventListener('click',e=>{e.preventDefault();const el=welcome.hidden?q('#mainContent'):welcome;el.focus();el.scrollIntoView({block:'start'});});
 const originalStart=startAdventure;
 startAdventure=function(i){originalStart(i);focusHeading();};
 const home=q('#home'), oldHome=home.onclick;
 home.onclick=e=>{oldHome(e);welcome.focus({preventScroll:true});};
 const motion=q('#motion');const oldMotion=motion.onclick;motion.setAttribute('aria-label','Pause animations');motion.setAttribute('aria-pressed','false');motion.onclick=e=>{oldMotion(e);motion.setAttribute('aria-label','Pause animations');motion.setAttribute('aria-pressed',String(document.body.classList.contains('paused')));};
 const decorate=()=>{
  q('#output')?.setAttribute('aria-live','polite');
  q('#labState')?.setAttribute('role','status');
  q('#scene svg')?.setAttribute('focusable','false');
  const gate=q('.dual-prediction');if(gate)gate.querySelectorAll('.gate-predict').forEach(g=>{g.setAttribute('role','group');g.setAttribute('aria-label',g.querySelector('span').textContent);});
 };
 const oldGo=go;go=function(i,scroll=true){oldGo(i,scroll);decorate();if(scroll&&welcome.hidden)focusHeading();};
 const oldStage=showStage;showStage=function(i,scroll=true){const was=document.activeElement;oldStage(i,scroll);decorate();if(scroll&&welcome.hidden&&(!was?.isConnected||was===q('#next')||was===q('#prev')||was?.getClientRects().length===0)){q(`[data-stage="${stage}"]`)?.focus({preventScroll:true});}};
 decorate();
})();
