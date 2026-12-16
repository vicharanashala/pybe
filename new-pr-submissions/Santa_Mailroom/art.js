/* Draw extra scene detail without replacing existing activity/result layers. */
(() => {
 const themes={1:['#edd5ae','#f7ebd2','A reading lamp and shelves'],2:['#c9ded5','#f0f2dd','A detailed desk with notes'],3:['#ddc3a5','#f5dfbd','Workshop parcels and tools'],4:['#bfd7d3','#e3eee4','Instrument panels'],5:['#e1cbb1','#f6ead8','Inspection signs'],6:['#e7c6b0','#f7e6cc','Wish racks'],7:['#cbd1b6','#e9ebd7','Paper archive']};
 function decor(i){const [dark,light]=themes[i];let out=`<defs><linearGradient id="roomDepth${i}" x2="0" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient><radialGradient id="lampGlow"><stop stop-color="#fff5b5" stop-opacity=".58"/><stop offset="1" stop-color="#fff5b5" stop-opacity="0"/></radialGradient></defs><rect x="0" y="0" width="1000" height="322" fill="url(#roomDepth${i})"/>`;
 // Scene-specific furnishings are placed behind the existing stage machinery.
 if(i===1)out+=`<g transform="translate(200 93)"><path d="M0 0h100v125H0Z" fill="#a9825d"/><path d="M8 8h84v109H8Z" fill="#715540"/>${[18,53,88].map(y=>`<path d="M8 ${y+25}h84" stroke="#b88e63" stroke-width="5"/>${Array.from({length:5},(_,n)=>`<rect x="${12+n*15}" y="${y}" width="12" height="23" rx="2" fill="${['#d7ba7b','#a94749','#72938a'][n%3]}"/>`).join('')}`).join('')}</g><ellipse cx="760" cy="155" rx="100" ry="105" fill="url(#lampGlow)"/><path d="M770 104v96h-44" fill="none" stroke="#8d6e49" stroke-width="5"/><path d="M750 110h40l12 25h-64Z" fill="#b65b45"/>`;
 if(i===2)out+=`<g opacity=".85">${[190,740].map(x=>`<rect x="${x}" y="110" width="72" height="91" rx="4" fill="#fff7dc" stroke="#8a9678" stroke-width="2"/>${[0,1,2,3].map(j=>`<path d="M${x+12} ${130+j*16}h48" stroke="#a3b5a0" stroke-width="2"/>`).join('')}`).join('')}</g>`;
 if(i===3)out+=`${[185,770].map(x=>`<g><rect x="${x}" y="192" width="64" height="45" rx="3" fill="#b6895e" stroke="#8d653f"/><path d="M${x} 214h64m-32-22v45" stroke="#dfbb86" stroke-width="3"/></g>`).join('')}`;
 if(i===4)out+=`${[165,835].map(x=>`<g><rect x="${x-30}" y="140" width="60" height="80" rx="4" fill="#51786b"/>${[0,1,2].map(j=>`<circle cx="${x}" cy="${155+j*18}" r="5" fill="${j===1?'#f4d48a':'#a5d6b9'}"/>`).join('')}</g>`).join('')}`;
 if(i===5)out+=`<g opacity=".6"><path d="M500 100v190" stroke="#9b7f63" stroke-width="2" stroke-dasharray="5 6"/><path d="M163 289h676" stroke="#a68c6e" stroke-width="4"/></g>`;
 if(i===6||i===7)out+=`${[180,760].map(x=>`<g><rect x="${x}" y="99" width="68" height="118" rx="4" fill="#a17a56"/>${[0,1,2].map(j=>`<rect x="${x+7}" y="${107+j*35}" width="54" height="28" fill="#e9dab8"/><path d="M${x+10} ${117+j*35}h47m-47 5h47" stroke="#c3ad85" stroke-width="2"/>`).join('')}</g>`).join('')}`;
 return out;}
 const old=scene;scene=function(){old();const svg=$('#scene svg');if(!svg)return;if(ch>0&&ch<8){const first=svg.querySelector('rect');if(first){first.insertAdjacentHTML('afterend',decor(ch));} // Keep floor, furniture and controls above the new background.

 }};
 // Subtle detail on the welcome scenery, with fixed ground contact and drifting clouds.
 const welcome=$('#welcomeScene svg');if(welcome){welcome.insertAdjacentHTML('beforeend',`<g pointer-events="none" opacity=".84"><path d="M132 590q23-10 46 0m48 13q27-9 54 0m275 2q30-10 61 0" stroke="#b9d0d9" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M140 418v107m-10 0h20" stroke="#53636b" stroke-width="8"/><path d="M122 417h36l-6 39h-24Z" fill="#f6d58b" stroke="#53636b" stroke-width="5"/><path d="M119 414l21-16 21 16" fill="#53636b"/><path d="M698 576q20-13 39 0q20-12 40 0" stroke="#c6dce2" stroke-width="4" fill="none"/></g>`);}
 scene();
})();
