/* Guess the Moral. Meaning is compared by a small sentence-embedding model that runs in this browser; the answer is never sent anywhere. */
(()=>{let model;
const load=()=>model||(model=import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2').then(t=>{t.env.allowLocalModels=false;return t.pipeline('feature-extraction','Xenova/all-MiniLM-L6-v2')}).catch(e=>{model=null;throw e}));
const vec=async(m,s)=>(await m(s,{pooling:'mean',normalize:true})).data;
const best=async(m,parts,examples)=>{const ex=[];for(const e of examples)ex.push(await vec(m,e));return parts.map(p=>Math.max(...ex.map(v=>v.reduce((s,x,i)=>s+x*p[i],0))))};
async function score(answer){const M=window.MORAL,m=await load();
 const text=answer.split(/[.!?;\n]+|,? (?:and|but|so) /).map(s=>s.trim()).filter(s=>s.split(/\s+/).length>2);
 const parts=[];for(const s of [...text,answer])parts.push(await vec(m,s));
 const wrong=await best(m,parts,M.wrong),points=[];
 for(const p of M.points){const sim=await best(m,parts,p.examples);
  const credit=Math.max(...sim.map((v,i)=>wrong[i]>v?0:Math.min(1,Math.max(0,(v-.25)/.4))));points.push({...p,credit})}
 let total=Math.round(points.reduce((s,p)=>s+p.weight*p.credit,0));
 if(answer.split(/\s+/).length<5)total=Math.min(total,30);
 return{total,points}}
const el=(tag,cls,text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const css=el('style','',`.mg textarea{width:100%;min-height:160px;padding:16px;font:inherit;border:2px solid var(--line,#ddd2c3);border-radius:14px;background:#fffdf9;color:#352921;resize:vertical}
.ring{width:170px;height:170px;border-radius:50%;margin:18px auto;display:grid;place-items:center;background:conic-gradient(#6a826c calc(var(--v)*1%),#e8ded0 0)}
.ring span{width:136px;height:136px;border-radius:50%;background:#fffdf9;color:#352921;display:grid;place-items:center;font:36px Georgia}
.truth{border:2px solid #b86f67;border-radius:14px;padding:18px;background:#fbefe9;color:#352921;margin:16px 0}`);document.head.append(css);
window.moralGame=(app,onDone)=>{app.innerHTML='';const card=el('div','section-card mg'),box=el('textarea',''),msg=el('p','feedback'),out=el('div',''),go=el('button','btn btn-primary','Submit Answer');
 box.placeholder='I think this story is about...';box.setAttribute('aria-label','Your answer');
 card.append(el('div','section-kicker','Game 3 of 3 · Guess the Moral'),el('h2','','What do you think this story is really about?'),el('p','','Think about everything the characters experienced. What was the main problem? What did they learn? Why was the concept important? Explain what you think the story was trying to teach you.'),box,go,msg,out);app.append(card);
 const onward=()=>{const n=el('button','btn btn-primary','Continue →');n.onclick=onDone;out.append(n)};
 const reveal=()=>{const t=el('div','truth');t.append(el('h3','','What the Story Was Actually Teaching'),el('p','',window.MORAL.moral));out.append(t)};
 go.onclick=async()=>{const a=box.value.trim();if(!a){msg.textContent='Write a sentence or two first.';return}
  go.disabled=box.disabled=true;out.textContent='';msg.textContent='Reading your answer… the first time downloads a small model, so give it a moment.';
  let r;try{r=await score(a)}catch(e){msg.textContent='The scoring model could not load. Check your internet connection and submit again.';go.disabled=box.disabled=false;
   const skip=el('button','btn','Skip scoring and show the moral');skip.onclick=()=>{out.textContent='';go.disabled=true;msg.textContent='';reveal();onward()};out.append(skip);return}
  msg.textContent='';const ring=el('div','ring'),num=el('span','');ring.append(num);out.append(ring);
  const start=performance.now(),tick=now=>{const v=Math.round(r.total*Math.min(1,(now-start)/1200));ring.style.setProperty('--v',v);num.textContent=v+'%';if(v<r.total)requestAnimationFrame(tick)};tick(start);
  out.append(el('h3','','Your Understanding: '+r.total+'%'));
  const sorted=[...r.points].sort((x,y)=>y.credit-x.credit),top=sorted[0],gap=sorted[sorted.length-1];
  out.append(el('p','','✓ '+(top.credit>=.25?top.good:'Good try putting it in your own words.')));
  out.append(el('p','','↗ '+(gap.credit<.65?gap.tip:'Nothing major missing. Well done!')));
  reveal();
  const again=el('button','btn','Try another answer');again.onclick=()=>window.moralGame(app,onDone);out.append(again);onward()}}})();
