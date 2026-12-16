// Export authored data only; this is a study-owned interchange format, not a registry entry.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const app=['lesson-content.js','play-renderer.js','navigation.js','mission-content.js','code-workshop.js'].map(n=>read('src/'+n)).join('');
function cut(start,end,text=app){const a=text.indexOf(start),b=text.indexOf(end,a+1);if(a<0||b<0)throw Error('Missing source section: '+start);return text.slice(a,b);}
const source=[app.slice(0,app.indexOf('let ch=0,')),cut('const reflection=','const originalShowStage='),cut('const labs=','const labDrafts='),cut('const transfers=','function transferPrompt',read('polish.js'))].join('\n');
const data=vm.runInNewContext(source+'\nJSON.stringify({lessons,reflection,labs,labModes,sampleOutputs,transfers,letters,rules,fields})');
const authored=JSON.parse(data);
const out={schema:'mailroom-authored-v1',studyId:'regex-santas-christmas-mailroom',concept:'Regular expressions',stages:['Story','Play','Discover','Learn','Code'],chapters:authored.lessons.map((lesson,i)=>({id:`chapter-${i+1}`, ...lesson, reflection:authored.reflection[i], coding:authored.labs[i], codingMode:authored.labModes[i],sampleOutput:authored.sampleOutputs[i],transfer:authored.transfers[i]})),fictionalLetters:authored.letters,postalRules:authored.rules,extractionPatterns:authored.fields};
const file=path.join(root,'integration','authored-lessons.json');const serialized=JSON.stringify(out,null,2)+'\n';
if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==serialized)throw Error('Authored lesson export is stale; npm run export:lessons');}else fs.writeFileSync(file,serialized);
console.log('Authored chapter export: '+out.chapters.length+' chapters');
