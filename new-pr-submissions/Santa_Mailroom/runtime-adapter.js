/* Study-owned integration boundary, not an upstream PyBe API. */
(() => {
 const host=window.MailroomHost;
 const hosted=host!==undefined && host!==null;
 if(hosted && (typeof host.execute!=='function' || typeof host.readProgress!=='function' || typeof host.writeProgress!=='function')) {
   throw new Error('Mailroom host must provide execute, readProgress and writeProgress before loading the study.');
 }
 const study='regex-santas-christmas-mailroom';
 const allowed=new Set(['mailroomVisited','mailroomLastChapter','mailroomStudio']);
 const chapter=n=>Number.isInteger(n)&&n>=0&&n<9;
 const stage=n=>Number.isInteger(n)&&n>=0&&n<5;
 const ids=a=>Array.isArray(a)?[...new Set(a.filter(chapter))]:[];
 function normalize(key,value){
   if(typeof value!=='string'||value.length>100000)return null;
   if(key==='mailroomLastChapter')return /^[0-8]$/.test(value)?value:'0';
   try{
     const v=JSON.parse(value);
     if(key==='mailroomVisited')return JSON.stringify(ids(v));
     const x=v&&typeof v==='object'&&!Array.isArray(v)?v:{};
     const drafts={};for(let i=0;i<9;i++){if(typeof x.drafts?.[i]==='string')drafts[i]=x.drafts[i].slice(0,6000);}
     return JSON.stringify({last:chapter(x.last)?x.last:0,stage:stage(x.stage)?x.stage:0,completed:ids(x.completed),drafts});
   }catch{return key==='mailroomVisited'?'[]':'{"last":0,"stage":0,"completed":[],"drafts":{}}';}
 }
 const snapshot=hosted ? host.readProgress(study) : null;
 if(hosted && (!snapshot || typeof snapshot!=='object' || Array.isArray(snapshot) || typeof snapshot.then==='function')) throw new Error('Host progress must be preloaded as a plain object.');
 const cache=Object.create(null);
 if(hosted)for(const key of allowed){const v=normalize(key,snapshot[key]);if(v!==null)cache[key]=v;}
 // Fail closed: only actual Python results can produce a successful assessment.
 function checkedResult(payload,value){
   if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Python unavailable: invalid runtime response.');
   if(payload.op!=='code')return value;
   if(Object.prototype.hasOwnProperty.call(value,'error'))return {...value,error:String(value.error||'Unknown Python error.'),passed:false};
   if(typeof value.passed!=='boolean'||!Array.isArray(value.checks)||!value.checks.length||value.checks.some(c=>!c||typeof c.ok!=='boolean')||value.passed!==value.checks.every(c=>c.ok))throw Error('Python unavailable: invalid assessment response.');
   return value;
 }
 let pending=null;
 window.MailroomProgress=Object.freeze({
  getItem(key){if(!allowed.has(key))throw new Error('Unknown progress key');if(hosted)return cache[key]??null;try{return normalize(key,localStorage.getItem(key));}catch{return null;}},
  setItem(key,value){if(!allowed.has(key))throw new Error('Unknown progress key');const normalized=normalize(key,String(value));if(normalized===null)throw Error('Progress value too large.');if(!hosted){localStorage.setItem(key,normalized);return;}const next={...cache,[key]:normalized};host.writeProgress(study,next);cache[key]=normalized;}
 });
 window.MailroomRuntime=Object.freeze({
   mode:hosted?'host':'local',
   cancel(){if(hosted&&pending&&typeof host.cancel==='function'){const old=pending;pending=null;old.reject(Error('Python run cancelled.'));host.cancel(study);}},
   async execute(payload){
     if(hosted){
       if(pending)throw Error('A Python request is already running.');
       return new Promise((resolve,reject)=>{
         const token={reject};pending=token;
         Promise.resolve().then(()=>{if(pending!==token)return;return host.execute(payload);}).then(value=>{
           if(pending!==token)return;pending=null;
           try{resolve(checkedResult(payload,value));}catch(error){reject(error);}
         },error=>{if(pending===token){pending=null;reject(Error('Python unavailable: '+(error?.message||String(error))));}});
       });
     }
     let response,value;
     try{
       response=await fetch('/api/regex',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
       if(!response.ok)throw Error('HTTP '+response.status);
       value=await response.json();
     }catch(error){throw Error('Python unavailable: start the local server with npm run dev. '+(error?.message||String(error)));}
     return checkedResult(payload,value);
   }
 });
 if(hosted&&typeof document!=='undefined')document.documentElement.dataset.mailroomHosted='true';
})();
