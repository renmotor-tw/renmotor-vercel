'use strict';
// Node 18+; no npm packages, inference APIs, secrets, or repository writes.
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const fit=require('../public/vehicle-knowledge/rider-fit.js');
const knowledge=require('../public/vehicle-knowledge/engine.js');
const catalog=require('../public/vehicle-knowledge/catalog.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const PUBLIC='https://renmotor-tw.github.io/vehicles.json';
async function readInventory(input){
 if(input===PUBLIC){const r=await fetch(PUBLIC,{signal:AbortSignal.timeout(30000),redirect:'error'});if(!r.ok)throw Error('Inventory HTTP '+r.status);return await r.json();}
 if(/^https?:/i.test(input))throw Error('Use canonical public URL or local inventory JSON');
 return JSON.parse(await fs.readFile(input,'utf8'));
}
const groupKey=g=>JSON.stringify([g.brand,g.model,g.year]);
function compare(previous,current){
 if(!previous?.research?.groups)return {baseline:true,added:[],removed:[],changed:[]};
 const a=new Map(previous.research.groups.map(g=>[groupKey(g),g])),b=new Map(current.research.groups.map(g=>[groupKey(g),g]));
 const compact=g=>({brand:g.brand,model:g.model,year:g.year,count:g.count,status:g.status,profileId:g.profileId,missingFields:g.missingFields,vehicles:g.vehicles});
 const signature=g=>JSON.stringify([g.count,g.status,g.profileId,g.missingFields,g.vehicles.map(v=>JSON.stringify([v.store,v.stockNumber,v.slug])).sort()]);
 return {baseline:false,added:[...b].filter(([k])=>!a.has(k)).map(([,g])=>compact(g)),removed:[...a].filter(([k])=>!b.has(k)).map(([,g])=>compact(g)),changed:[...b].filter(([k,g])=>a.has(k)&&signature(g)!==signature(a.get(k))).map(([k,g])=>({before:compact(a.get(k)),after:compact(g)}))};
}
// HEAD only; changes in metadata flag manual review, not new or verified specs.
// No retry; at most six known HTTPS manufacturer URLs per run. No following redirects.
async function checkSources(previous,day){
 const allowed=new Set(['www.yamaha-motor.com.tw','yamaha-motor.com.tw','www.gogoro.com','gogoro.com','cdn.gogoro.com','tw.sym-global.com','www.kymco.com.tw','kymco.com.tw','www.pgo.com.tw','pgo.com.tw','www.aeonmotor.com.tw','aeonmotor.com.tw','www.suzukimotor.com.tw']);
 const urls=[...new Set(fit.profiles.flatMap(p=>[p.source,p.extra]).filter(Boolean))].filter(s=>{try{const u=new URL(s);return u.protocol==='https:'&&allowed.has(u.hostname)&&!u.username&&!u.password&&!u.port;}catch{return false;}}).sort();
 const old={...(previous?.sourceChecks||{})};
 if(!urls.length)return old;
 const start=(Math.floor(Date.parse(day+'T00:00:00Z')/86400000)*6)%urls.length;
 for(let i=0;i<Math.min(6,urls.length);i++){
  const url=urls[(start+i)%urls.length],prior=old[url]; if(prior?.checkedDay===day)continue;
  try{const r=await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(8000)});const meta=[r.headers.get('etag'),r.headers.get('last-modified')];const fingerprint=r.ok&&meta.some(Boolean)?hash(JSON.stringify(meta)):null;
   old[url]={checkedDay:day,httpStatus:r.status,fingerprint,previousFingerprint:prior?.fingerprint||null,reviewNeeded:!fingerprint||Boolean(prior?.fingerprint&&prior.fingerprint!==fingerprint),note:'HTTP metadata only; not evidence of specification changes'};
  }catch(e){old[url]={checkedDay:day,fingerprint:null,reviewNeeded:true,note:'Fetch failed; retain existing reference and review manually'};}
 }
 return old;
}
async function main(){
 const args=process.argv.slice(2),get=(key,def)=>{const i=args.indexOf(key);if(i<0)return def;if(!args[i+1]||args[i+1].startsWith('--'))throw Error('Missing value for '+key);return args[i+1];};
 const input=get('--inventory',PUBLIC),output=get('--output','renmotor-daily-research.json'),priorPath=get('--previous',output);
 let previous=null;try{previous=JSON.parse(await fs.readFile(priorPath,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
 const rows=await readInventory(input);if(!Array.isArray(rows)||!rows.length)throw Error('Empty or invalid inventory; previous report preserved');
 const kb=knowledge.build(catalog),research=fit.inventoryResearch(rows,kb);
 const day=new Date(Date.now()+8*3600000).toISOString().slice(0,10);
 const report={version:'4.3.0',day,generatedAt:new Date().toISOString(),inventorySource:input,aiCalls:0,research,audit:kb.audit(rows)};
 report.diff=compare(previous,report);report.sourceChecks=args.includes('--check-sources')?await checkSources(previous,day):(previous?.sourceChecks||{});
 // Write atomically; never write catalog/engine files.
 if(/\.(js|cjs|mjs|html|yml|yaml)$/i.test(output)||path.resolve(output)===path.resolve(__dirname,'../public/vehicle-knowledge/catalog.json'))throw Error('Choose a separate report JSON path');
 const tmp=output+'.tmp';await fs.writeFile(tmp,JSON.stringify(report,null,2)+'\n');await fs.rename(tmp,output);
 console.log(JSON.stringify({day,total:research.total,referenceCovered:research.covered,missing:research.missing,groups:research.groups.length,added:report.diff.added.length,removed:report.diff.removed.length,changed:report.diff.changed.length,aiCalls:0,output}));
}
module.exports={compare};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
