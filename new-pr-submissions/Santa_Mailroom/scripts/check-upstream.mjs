// Read-only inspection of a real PyBe checkout. Never modifies the upstream registry.
import fs from 'node:fs';
import path from 'node:path';
const root=process.argv[2];
if(!root){console.error('Usage: npm run check:upstream -- <path-to-PyBe-checkout>');process.exit(2);}
const paths=['package.json','README.md','new-pr-submissions','client/src/learning','library/learning','shared/lesson-registry.json','tests'];
const missing=paths.filter(p=>!fs.existsSync(path.join(root,p)));
if(missing.length){console.error('Missing expected upstream paths:',missing.join(', '));process.exit(1);}
const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const registry=JSON.parse(fs.readFileSync(path.join(root,'shared/lesson-registry.json'),'utf8'));
const required=['dev','catalog','test','test:browser'];
const absent=required.filter(k=>typeof pkg.scripts?.[k]!=='string');
if(absent.length||!registry.collections){console.error('Upstream structure differs from reviewed README. Inspect manually.',absent);process.exit(1);}
for(const dir of ['client/src/learning','library/learning','tests']){console.log('\n'+dir);console.log(fs.readdirSync(path.join(root,dir)).join('\n'));}
console.log('\nIntake target:',path.join(root,'new-pr-submissions','regex-santas-christmas-mailroom'));
console.log('Upstream structure confirmed; native runtime/UI/progress integration NOT verified. No upstream files changed.');
