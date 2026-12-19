/* Final learning refinements. Every answer is checked against Python, not JS regex. */
(()=>{
 const $q=s=>document.querySelector(s);
 const safe=E;
 const readings=[
  'I would love a camera.', 'Please bring me a CAMERA.', 'I wish for a Camera.',
  'I have a camera already.', 'I would like a book.', 'Could I have a C++ book?'
 ];
 const cases={India:['600028','6000289','ABC600028','62501'],Japan:['100-0001','100-00012','XX100-0001','10-001'],Canada:['K1A 0B1','K1A 0B11','XXK1A 0B1','K1A 0B']};
 function installSearch(){
  const stack=$q('.station-stack'), action=$q('#stationSearch'), word=$q('#stationWord'), ignore=$q('#stationCase');
  if(!stack||!action)return;
  const host=$q('#station'), note=$q('#stationNote');
  host.querySelector('h2').textContent='Read the envelopes, then test your search';
  host.querySelector('h2+p').textContent='Choose every letter you think contains the search text. Flip the case switch and try again.';
  stack.classList.add('prediction-stack');
  let selected=new Set(),revision=0;
  function draw(){stack.innerHTML=readings.map((text,i)=>`<button type="button" class="prediction-letter" data-letter-predict="${i}" aria-pressed="${selected.has(i)}"><span class="letter-number">${String(i+1).padStart(2,'0')}</span><span>${safe(text)}</span><span class="letter-check" aria-hidden="true">${selected.has(i)?'✓':'○'}</span></button>`).join('');stack.querySelectorAll('button').forEach(b=>b.onclick=()=>{let i=+b.dataset.letterPredict;if(selected.has(i))selected.delete(i);else selected.add(i);revision++;b.setAttribute('aria-pressed',String(selected.has(i)));b.querySelector('.letter-check').textContent=selected.has(i)?'✓':'○';note.textContent='Prediction selected. Check it with Python.';});}
  function reset(){revision++;selected.clear();draw();note.textContent='Make a new prediction for this search.';}
  draw();word.addEventListener('input',reset);ignore.addEventListener('change',reset);
  action.textContent='Check my prediction';
  action.onclick=async()=>{let version=++revision,guess=new Set(selected),term=word.value,flag=ignore.checked;action.disabled=true;try{let r=await api({op:'letter_search',letters:readings,word:term,ignore:flag});if(!stack.isConnected||version!==revision)return;let differences=0;for(const row of r.letters){const b=stack.querySelector(`[data-letter-predict="${row.index}"]`);const same=guess.has(row.index)===row.matched;differences+=!same;b.classList.toggle('prediction-missed',!same);const a=Array.from(readings[row.index]);if(row.span){const [s,e]=row.span;b.children[1].innerHTML=safe(a.slice(0,s).join(''))+'<mark>'+safe(a.slice(s,e).join(''))+'</mark>'+safe(a.slice(e).join(''));}const feedback=b.querySelector('.letter-check');feedback.removeAttribute('aria-hidden');feedback.textContent=(row.matched?'Match':'No match')+(same?' · Correct prediction':' · Revisit prediction');}note.textContent=`Python found ${r.count} matching letters. ${differences?'Read the per-letter feedback and revisit incorrect predictions.':'Your prediction agrees with Python.'} A mention is not necessarily a request.`;$q('#text').value=readings.join('\n');$q('#pattern').value=term;$q('#ignore').checked=flag;$q('#run').click();}catch(e){if(stack.isConnected&&version===revision)note.textContent=e.message;}finally{action.disabled=false;}};
 }
 function installGates(){
  const host=$q('#station'), action=$q('#testGates');if(!host||!action)return;
  host.querySelector('h2+p').textContent='Predict each gate independently. A code can contain a correct-looking substring and still fail the whole-field rule.';
  const original=host.querySelector('.gate-cases');const select=document.createElement('div');select.className='gate-country';select.innerHTML='<label for="gateCountry">Postal format</label><select id="gateCountry"><option>India</option><option>Japan</option><option>Canada</option></select><code id="gateRule"></code>';original.before(select);
  const guessRow=host.querySelector('[data-guess]').parentElement;guessRow.previousElementSibling.textContent='Predict both gates before revealing Python’s result.';
  guessRow.innerHTML='<div class="gate-predict"><span>Gate 1 · search()</span><div><button type="button" data-predict-search="true">Pass</button><button type="button" data-predict-search="false">Stop</button></div></div><div class="gate-predict"><span>Gate 2 · fullmatch()</span><div><button type="button" data-predict-full="true">Pass</button><button type="button" data-predict-full="false">Stop</button></div></div>';
  guessRow.classList.add('dual-prediction');let selected='',pred={search:null,full:null},revision=0;const note=$q('#stationNote');
  const reset=()=>{pred={search:null,full:null};guessRow.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));};
  function render(){revision++;const country=$q('#gateCountry').value;$q('#gateRule').textContent=rules[country][0];selected=cases[country][1];reset();original.innerHTML=cases[country].map(v=>`<button class="station-button" type="button" data-gate="${safe(v)}" aria-pressed="${selected===v}">${safe(v)}</button>`).join('');original.querySelectorAll('button').forEach(b=>b.onclick=()=>{revision++;selected=b.dataset.gate;reset();original.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));note.textContent='Predict both gates for '+selected+'.';});}
  $q('#gateCountry').onchange=render;render();
  for(const kind of ['search','full'])guessRow.querySelectorAll(`[data-predict-${kind}]`).forEach(b=>b.onclick=()=>{revision++;pred[kind]=b.dataset[kind==='search'?'predictSearch':'predictFull']==='true';guessRow.querySelectorAll(`[data-predict-${kind}]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));});
  action.onclick=async()=>{if(pred.search===null||pred.full===null){note.textContent='Choose Pass or Stop for each gate first.';return;}const version=++revision,country=$q('#gateCountry').value,p=rules[country][0],text=selected,guess={...pred};action.disabled=true;try{let r=await api({op:'full',pattern:p,text});if(!host.isConnected||version!==revision)return;note.textContent=`search(): ${r.search?'Pass':'Stop'} · fullmatch(): ${r.full?'Pass':'Stop'}. ${guess.search===r.search&&guess.full===r.full?'Both predictions agree with Python.':'Compare both predictions with Python.'}`;$q('#country').value=country;$q('#text').value=text;$q('#pattern').value=p;$q('#run').click();}catch(e){if(host.isConnected)note.textContent=e.message;}finally{action.disabled=false;}};
 }
 function installReview(){
  const host=$q('#station'),action=$q('#batchRun'),out=$q('#batchManifest');if(!host||!action)return;
  host.querySelector('h2').textContent='The last mailbag: review each letter';
  host.querySelector('h2+p').textContent='Read the letter, make a decision, then compare your decision with Python.';
  host.querySelector('.manifest-intro').hidden=true;
  const board=document.createElement('div');board.className='review-desk';out.before(board);action.before(board);
  let guesses=Array(letters.length).fill(null), checked=null,index=0,revision=0,busy=false;
  const flight=$q('#flightDemo');if(flight)flight.disabled=true;
  board.innerHTML=`<nav class="letter-tabs" aria-label="Mailbag letters">${letters.map((a,i)=>`<button type="button" data-open-letter="${i}" aria-label="Open letter ${i+1}, ${safe(a[0])}"><span aria-hidden="true">✉</span><span>Letter ${i+1}</span></button>`).join('')}</nav><div class="review-paper"><div class="paper-heading"><div><span class="station-kicker" id="reviewCounter"></span><h3 id="reviewName"></h3></div><span class="paper-seal" aria-hidden="true">✳</span></div><pre id="reviewText"></pre><div class="review-options" role="group" aria-label="Your prediction"><button type="button" data-review="false">Fields look complete</button><button type="button" data-review="true">Needs inspection</button></div><p id="reviewFeedback" role="status"></p></div><div class="review-nav"><button class="btn secondary" id="reviewPrev" type="button">← Previous letter</button><span id="reviewProgress" aria-live="polite"></span><button class="btn secondary" id="reviewNext" type="button">Next letter →</button></div>`;
  function render(){
    board.querySelector('#reviewCounter').textContent=`Letter ${index+1} of ${letters.length}`;
    board.querySelector('#reviewName').textContent=letters[index][1]+' · '+letters[index][0];
    board.querySelector('#reviewText').textContent=letter(index);
    board.querySelectorAll('[data-open-letter]').forEach((b,i)=>{b.classList.toggle('chosen',i===index);b.classList.toggle('read',guesses[i]!==null);if(i===index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});
    board.querySelectorAll('[data-review]').forEach(b=>{b.disabled=busy;b.setAttribute('aria-pressed',String(guesses[index]===(b.dataset.review==='true')))});
    board.querySelector('#reviewPrev').disabled=index===0;board.querySelector('#reviewNext').disabled=index===letters.length-1;
    board.querySelector('#reviewProgress').textContent=`${guesses.filter(x=>x!==null).length} of ${letters.length} reviewed`;
    const row=checked?.[index];board.querySelector('#reviewFeedback').textContent=row?`${guesses[index]===row.formatReview?'Your prediction agrees with Python.':'Revisit your prediction.'} ${row.reasons.length?row.reasons.join(' · '):'Fields and supported postal format matched; human confirmation still required.'}`:guesses[index]===null?'What do you notice about the fields and postal code?':'Prediction saved. Open another letter or check the mailbag.';
    action.disabled=busy; if(flight)flight.disabled=!checked||!checked.every((r,i)=>r.formatReview===guesses[i]);
    const sceneLaunch=document.querySelector('.scene-action[data-action="launch"]');if(sceneLaunch)sceneLaunch.disabled=flight?.disabled??true;
  }
  board.querySelectorAll('[data-open-letter]').forEach(b=>b.onclick=()=>{index=+b.dataset.openLetter;render()});
  board.querySelector('#reviewPrev').onclick=()=>{index=Math.max(0,index-1);render()};board.querySelector('#reviewNext').onclick=()=>{index=Math.min(letters.length-1,index+1);render()};
  board.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>{guesses[index]=b.dataset.review==='true';revision++;checked=null;out.textContent='';const layer=$q('#visualResult');if(layer)layer.replaceChildren();const proof=$q('#output');if(proof)proof.textContent='Check the mailbag again to see the new Python result.';render()});
  action.textContent='Compare all letters with Python';
  action.onclick=async()=>{const missing=guesses.indexOf(null);if(missing!==-1){index=missing;render();out.textContent='Make a prediction for every letter first.';return;}const version=++revision;busy=true;render();out.textContent='Python is inspecting the mailbag…';try{
    const result=await api({op:'dispatch_batch',letters:letters.map((_,i)=>letter(i)),patterns:fields});
    if(!board.isConnected||version!==revision)return;
    checked=result.records;const firstWrong=checked.findIndex((r,i)=>r.formatReview!==guesses[i]);if(firstWrong!==-1)index=firstWrong;
    out.textContent=firstWrong===-1?'Your review agrees with Python. The practice sleigh is ready! All real addresses and wishes still require human confirmation.':'Compare the feedback for the selected letter, revise your prediction and check again.';
    const layer=$q('#visualResult');if(layer){layer.innerHTML=frame(245,145,510,58,'#fff8e6','#ad9674',8)+txt(500,169,`${result.formatMatched} format-matched · ${result.needsReview} need inspection`,17)+txt(500,190,firstWrong===-1?'Practice flight ready · human confirmation still required':'Review the highlighted letter before practice flight',13);}
    // Keep the advanced experiment available without overwriting the batch illustration.
    const proof=$q('#output');if(proof){const summary=document.createElement('p');summary.textContent='Python batch result (format checks only)';const pre=document.createElement('pre');pre.className='batch-json';pre.textContent=JSON.stringify(result,null,2);proof.replaceChildren(summary,pre);}$q('#text').value=letter(index);
  }catch(e){if(board.isConnected)out.textContent=e.message;}finally{busy=false;if(board.isConnected)render();}};
  if(flight){flight.textContent='Launch practice sleigh →';flight.setAttribute('aria-describedby','flightHint');const hint=flight.nextElementSibling;if(hint){hint.id='flightHint';hint.textContent='Compare every prediction with Python before launching. This is a fictional practice flight, not approval of an address.';}}
  render();
 }
 function install(){if(ch===1)installSearch();if(ch===5)installGates();if(ch===8)installReview();
  if([1,5,8].includes(ch)){const out=$q('#output');const panel=out?.parentElement;if(panel){const wrap=document.createElement('details');wrap.className='advanced-controls result-inspector';wrap.innerHTML='<summary>Inspect Python output and match trace</summary>';panel.before(wrap);wrap.append(panel);const heading=panel.querySelector('h3');if(heading)heading.hidden=true;}const direction=$q('#station .scene-direction');if(direction)direction.textContent='Check your predictions here or activate the illustrated machine.';}
 }
 const prevWork=work;work=function(){prevWork();install();};
 // Repeated dialogue belongs to Story, not every Play station. Keep help available in the same place.
 const oldStage=showStage;showStage=function(i,scroll=true){oldStage(i,scroll);const main=$q('main');main.querySelector('.scene-card .speech').classList.toggle('play-context',i===1);};
 install();
})();
