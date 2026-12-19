/* Final interaction polish. Native buttons remain a complete keyboard/touch alternative. */
(()=>{
 let observer;
 function attachSorting(){
  observer?.disconnect();
  const scene=document.querySelector('#scene'), tiles=scene?.querySelector('.scene-tiles'), source=document.querySelector('#sortChallenge');
  if(ch!==3||!tiles||!source)return;
  scene.querySelector('.sort-destinations')?.remove();
  const layer=document.createElement('div');layer.className='sort-destinations';
  layer.innerHTML='<div class="sort-drop" data-drop="true" aria-label="Matching tray drop area"><span>Drop matching</span></div><div class="sort-drop" data-drop="false" aria-label="Remaining tray drop area"><span>Drop remaining</span></div>';
  scene.append(layer);
  let drag=null;
  function enhance(){[...tiles.children].forEach((tile,i)=>{tile.draggable=true;tile.title='Drag to a tray or click to select';tile.ondragstart=e=>{drag=i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(i));layer.classList.add('drag-active');};tile.ondragend=()=>{drag=null;layer.classList.remove('drag-active');layer.querySelectorAll('.over').forEach(x=>x.classList.remove('over'));};});}
  layer.querySelectorAll('[data-drop]').forEach(zone=>{zone.ondragover=e=>{if(drag!==null){e.preventDefault();e.dataTransfer.dropEffect='move';zone.classList.add('over');}};zone.ondragleave=()=>zone.classList.remove('over');zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');if(drag===null)return;const wanted=zone.dataset.drop,button=tiles.children[drag];if(button&&button.getAttribute('aria-pressed')!==wanted)button.click();drag=null;layer.classList.remove('drag-active');};});
  enhance();observer=new MutationObserver(enhance);observer.observe(tiles,{childList:true});
  const direction=document.querySelector('#station .scene-direction');if(direction)direction.textContent='Drag a tile into either tray, or click to select uppercase letters. Then check your prediction against Python.';
  const hint=document.querySelector('#station .station-kicker');if(hint)hint.textContent='Predict which characters belong in the matching tray. Drag or select each uppercase English letter.';
 }
 const originalWork=work;work=function(){originalWork();attachSorting();};
 const originalStage=showStage;showStage=function(i,scroll=true){originalStage(i,scroll);if(i===1&&ch===3)attachSorting();if(i===2)transferPrompt();};
 // A short, non-Christmas knowledge-transfer prediction in each Discover stage.
 const transfers=[
  ['Library notice','Return books on Friday.','Which pattern finds a word in this notice?',['Friday','Monday'],0,'The literal pattern Friday occurs in the notice.'],
  ['Course catalogue','Intro to PYTHON','Which search finds python here?',['Case-sensitive search','Case-insensitive search'],1,'The case flag allows the lowercase pattern to match uppercase text.'],
  ['Inventory label','Shelf ٣, bin 12','Which pattern finds the Unicode decimal digits?',['\\d','[A-Z]'],0,'Python’s Unicode digit class includes ٣ as well as 1 and 2.'],
  ['Library identifier','B7Z-4','Which class extracts B and Z?',['[0-9]','[A-Z]'],1,'The uppercase English range matches B and Z, not the digits or dash.'],
  ['Classroom code','AB-1234','Which rule describes four digits after the hyphen?',['[0-9]{3}','[0-9]{4}'],1,'The exact repetition count is four.'],
  ['Registration field','ID1234extra','Which function rejects extra characters for the rule ID[0-9]{4}?',['re.search','re.fullmatch'],1,'Full matching requires the entire field to follow the pattern.'],
  ['Study note','Topic: matrices','Which part should a capture group return?',['Topic:','matrices'],1,'Capture the value after the label, rather than the label itself.'],
  ['Structured inventory','Pen; Book; Ruler','Which operation separates the three items?',['re.split','re.search'],0,'Splitting on semicolons yields the individual structured list items.'],
  ['Fictional application','Country: Unknown','No postal rule is known. What should the program do?',['Guess a pattern','Hold for manual review'],1,'An unknown format cannot be validated safely by guessing.']
 ];
 function transferPrompt(){const node=document.querySelector('#discovery');if(!node)return;node.querySelector('.transfer-practice')?.remove();const [title,text,q,choices,answer,why]=transfers[ch];const wrap=document.createElement('section');wrap.className='transfer-practice';wrap.innerHTML=`<div class="station-kicker">Beyond Christmas · Quick check</div><h3>${E(title)}</h3><pre>${E(text)}</pre><p>${E(q)}</p><div class="transfer-choices"></div><p class="transfer-feedback" role="status"></p>`;const choiceBox=wrap.querySelector('.transfer-choices');choices.forEach((label,i)=>{const b=document.createElement('button');b.className='btn secondary';b.textContent=label;b.setAttribute('aria-pressed','false');b.onclick=()=>{[...choiceBox.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));wrap.querySelector('.transfer-feedback').textContent=(i===answer?'Correct. ':'Not quite. ')+why;};choiceBox.append(b);});node.append(wrap);}
 // Keep the final mission's large reusable dictionary out of the main reading flow.
 const oldLesson=lesson;lesson=function(){oldLesson();if(ch===8){const sample=document.querySelector('.lab-input pre');if(sample){sample.textContent='text = '+JSON.stringify(labs[8].inputs.text);const detail=document.createElement('details');detail.className='rules-reference';detail.innerHTML='<summary>Inspect the supplied postal_rules dictionary</summary><pre></pre><p>Choose the rule with the country extracted from the letter. No country rule is selected for you.</p>';detail.querySelector('pre').textContent=JSON.stringify(labs[8].inputs.postal_rules,null,2);sample.after(detail);}}};
 // The initial scene has already been rendered by earlier lesson scripts.
 if(ch===3)attachSorting();
})();
