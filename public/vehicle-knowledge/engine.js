(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RenMotorKnowledge=api})(typeof globalThis==='object'?globalThis:this,function(){
"use strict";
function purposeModel(b){
 const brand=String(b.brand||'').toUpperCase().replace(/\s/g,'');
 const name=String(b.model||'').normalize('NFKC').toUpperCase().replace(/^【[^】]*】\s*/,'').replace(/^【[^\d]*?(?=\d{4})/,'').replace(/^\d{4}\s*/,'').replace(/[\s\-_'’·.]/g,'');
 const labels={YAMAHA:/^(?:(?:山葉|YAMAHA))+/,SYM:/^(?:(?:三陽|SYM))+/,KYMCO:/^(?:(?:光陽|KYMCO))+/,PGO:/^(?:(?:摩特動力|PGO))+/,GOGORO:/^(?:(?:睿能|GOGORO))+/,SUZUKI:/^(?:(?:台鈴|鈴木|SUZUKI))+/,HONDA:/^(?:(?:本田|HONDA))+/,AEON:/^(?:(?:宏佳騰|AEON))+/,HARTFORD:/^(?:(?:哈特佛|HARTFORD))+/,KAWASAKI:/^(?:(?:川崎|KAWASAKI))+/,VESPA:/^(?:(?:偉士牌|VESPA))+/,BMW:/^BMW/,APRILIA:/^(?:(?:APRILIA|艾普利亞|阿普利亞))+/,CFMOTO:/^(?:(?:CFMOTO|春風))+/,LAMBRETTA:/^(?:(?:LAMBRETTA|蘭美達))+/};
 return {brand,name:labels[brand]?name.replace(labels[brand],''):name};
}

function build(catalog){
 if(!catalog||catalog.schemaVersion!==1||!Array.isArray(catalog.families))throw Error('Invalid knowledge schema');
 const byBrand=new Map(),ids=new Set(),keys=new Set(['commute','sport','tour','two','manual']);
 for(const f of catalog.families){
  if(!f.id||ids.has(f.id)||!f.brand||!f.name||!f.match||!f.scores||!['provisional','verified'].includes(f.status))throw Error('Invalid family '+f.id);
  if(!Object.entries(f.scores).every(([k,v])=>keys.has(k)&&[2,3].includes(v)))throw Error('Invalid scores '+f.id);
  if(f.status==='verified'&&(!Array.isArray(f.sources)||!f.sources.length||!f.reviewedAt))throw Error('Verified record requires sources and review date');
  ids.add(f.id);const rows=byBrand.get(f.brand)||[];rows.push({family:f,regex:new RegExp(f.match)});byBrand.set(f.brand,rows);
 }
 function identify(b){const {brand,name}=purposeModel(b);const row=(byBrand.get(brand)||[]).find(x=>x.regex.test(name));return row?.family||null}
 function variantHint(b,f){
  if(!f)return '';
  const n=String(b.model||'').normalize('NFKC').toUpperCase();
  if(f.brand==='YAMAHA'&&f.name==='勁戰'){const m=n.match(/(?:勁戰|CYGNUS)\s*(3|4|5|6\.5|6|7|三|四|五|六|七)\s*代/);return m?m[1]+'代':''}
  if(f.brand==='SYM'&&f.name==='JET'){const m=n.match(/(?:NEW\s*)?JET\s*(SL\s*\+|SL|SR|S)(?=\s|[0-9+（(]|$)/);return m?m[1].replace(/\s/g,''):''}
  if(f.brand==='SYM'&&f.name==='DRG'){const m=n.match(/DRG\s*(2\.5|2\.0|2)(?=\s|[（(]|$)/);return m?m[1]:''}
  if(f.brand==='YAMAHA'&&['FORCE','SMAX','MT-15','R15','NMAX'].includes(f.name)){const m=n.match(/(?:\bV\s*([1-4])\b|\b(2\.0|2\s*0)\b)/);return m?(m[1]?'V'+m[1]:'2.0'):''}
  return '';
 }
 function audit(rows){
  const known=new Map(),unknown=new Map();let matched=0,unreviewed=0,unresolvedVariant=0;
  for(const b of rows){
   const f=identify(b),year=Number.isInteger(b.year)?b.year:null;
   if(!f){const raw=purposeModel(b),key=raw.brand+' '+String(b.model||'').trim();const x=unknown.get(key)||{brand:raw.brand,model:String(b.model||''),count:0,years:[]};x.count++;if(year&&!x.years.includes(year))x.years.push(year);unknown.set(key,x);continue}
   matched++;if(f.status!=='verified')unreviewed++;
   const x=known.get(f.id)||{id:f.id,brand:f.brand,name:f.name,status:f.status,count:0,years:[],variants:{},unspecifiedVariant:0};
   x.count++;if(year&&!x.years.includes(year))x.years.push(year);
   const v=variantHint(b,f);if(v)x.variants[v]=(x.variants[v]||0)+1;else{x.unspecifiedVariant++;unresolvedVariant++}known.set(f.id,x);
  }
  return {total:rows.length,matched,unknownCount:rows.length-matched,unreviewed,unresolvedVariant,known:[...known.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name)),unknown:[...unknown.values()].sort((a,b)=>b.count-a.count||a.model.localeCompare(b.model))};
 }
 return {identify,variantHint,audit,score:b=>identify(b)?.scores||{}};
}
return {build,purposeModel};
});