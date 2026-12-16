(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RenRiderFit=api})(typeof globalThis==='object'?globalThis:this,function(){'use strict';
const records=[{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"SYM","name":"WOO","match":"WOO","testYear":2023,"seatMm":738,"points":[{"inseamMm":763,"outcome":"flat"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"AEON","name":"New COIN","match":"NEW\\s*CO[-\\s]*IN","testYear":2023,"seatMm":760,"points":[{"inseamMm":755,"outcome":"slight"},{"inseamMm":790,"outcome":"flat"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"SYM","name":"JET SL（125）","match":"JET\\s*SL(?!\\s*[+＋]|\\s*158)(?=\\s|125|$)","testYear":2023,"seatMm":780,"points":[{"inseamMm":805,"outcome":"flat"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"SYM","name":"Fiddle LT","match":"FIDDLE\\s*LT","testYear":2023,"seatMm":765,"points":[{"inseamMm":782,"outcome":"flat"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"SYM","name":"Fiddle 125","match":"FIDDLE\\s*125","testYear":2023,"seatMm":770,"points":[{"inseamMm":805,"outcome":"flat"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"YAMAHA","name":"六代勁戰 GRYPHUS","match":"(?:勁戰\\s*(?:六|6)\\s*代|CYGNUS\\s*GRYPHUS)","testYear":2023,"seatMm":785,"points":[{"inseamMm":738,"outcome":"difficult"},{"inseamMm":843,"outcome":"contact"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"YAMAHA","name":"FORCE 2.0","match":"FORCE\\s*2\\s*\\.\\s*0","testYear":2023,"seatMm":815,"points":[{"inseamMm":738,"outcome":"difficult"},{"inseamMm":843,"outcome":"contact"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://forum.jorsindo.com/thread-2569853-1-1.html","sourceTitle":"小老婆機車座高實測（2023）","brand":"SYM","name":"MMBCU 初期車系","match":"MMBCU|曼巴","exclude":"電驅|ZRSG","testYear":2023,"seatMm":803,"points":[{"inseamMm":843,"outcome":"contact"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"},{"source":"https://motowind.net/%E3%80%90%E5%8B%95%E6%85%8B%E8%A9%A6%E9%A7%95%E3%80%91yamaha-force-2-0-%E5%A4%A7%E7%A0%B4%E5%A4%A7%E7%AB%8B%E7%9A%84%E5%8B%87%E6%B0%A3/","sourceTitle":"Motowind FORCE 2.0 試駕","brand":"YAMAHA","name":"FORCE 2.0","match":"FORCE\\s*2\\s*\\.\\s*0","testYear":2021,"seatMm":815,"points":[{"heightCm":169,"outcome":"tip"}],"checkedAt":"2026-12-16","scope":"測試車型參考，非中古實車驗證"}];
const names={flat:'雙腳平踩',slight:'雙腳微踮',tip:'需踮腳（幅度未明）',contact:'雙腳著地（未確認平踩）',difficult:'雙腳著地困難'};
function refs(b){return records.filter(r=>r.brand===b.brand&&new RegExp(r.match,'i').test(String(b.model||'').normalize('NFKC'))&&(!r.exclude||!new RegExp(r.exclude,'i').test(b.model)))}
function assess(b,{height=0,inseam=0,preference=''}={}){
 const available=refs(b),same=available.filter(r=>r.testYear===b.year);
 const candidates=(same.length?same:available).flatMap(r=>r.points.map(p=>({r,p,d:inseam&&p.inseamMm?Math.abs(inseam*10-p.inseamMm):!inseam&&height&&p.heightCm?Math.abs(height-p.heightCm)*10:Infinity}))).sort((a,b)=>a.d-b.d);
 const near=candidates[0],usable=near&&Number.isFinite(near.d)&&near.d<=10;
 const scoped=Boolean(usable&&near.r.testYear===b.year);
 let rank=0;
 if(scoped){if(preference==='flat')rank=near.p.outcome==='flat'?3:near.p.outcome==='difficult'?-1:1;else if(preference==='slight')rank=['flat','slight'].includes(near.p.outcome)?3:near.p.outcome==='difficult'?-1:1;else rank=near.p.outcome==='difficult'?-1:1}
 return {available,near:usable?near:null,scoped,rank};
}
const bands={le150:[0,150],'151-155':[151,155],'156-160':[156,160],'161-165':[161,165],'166-170':[166,170],'171-175':[171,175],'176-180':[176,180],ge181:[181,Infinity]};
function assessBand(b,{band='',preference=''}={}){
 const available=refs(b),bounds=bands[band],year=Number(b.year);
 const same=available.filter(r=>r.testYear===year);
 const points=bounds?same.flatMap(r=>r.points.filter(p=>Number.isFinite(p.heightCm)&&p.heightCm>=bounds[0]&&p.heightCm<=bounds[1]).map(p=>({r,p}))):[];
 const outcomes=[...new Set(points.map(x=>x.p.outcome))];
 const outcome=outcomes.length===1?outcomes[0]:null;
 let rank=0;
 if(outcome&&(!preference||['flat','slight'].includes(preference))){
  if(outcome==='difficult')rank=-1;
  else if(preference==='flat')rank=outcome==='flat'?3:outcome==='tip'?-1:0;
  else if(preference==='slight')rank=['flat','slight'].includes(outcome)?3:0;
  else rank=['flat','slight'].includes(outcome)?2:0;
 }
 return {available,points,outcome,rank,scoped:points.length>0};
}
return {records,names,refs,assess,assessBand,bands};
});