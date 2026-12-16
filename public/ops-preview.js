(function(){'use strict';
const $=id=>document.getElementById(id),fmt=n=>n==null?'—':Number(n).toLocaleString('zh-TW');let mode='empty',period='7',rank='views';
const samples={
'7':{users:842,viewers:490,line:76,leads:13,sales:4,sessions:[310,225,288,84,55],clicks:[29,18,21,5,3],trend:[[108,63],[116,70],[123,75],[102,55],[134,83],[154,89],[175,99]]},
'30':{users:3680,viewers:2100,line:186,leads:32,sales:8,sessions:[1500,850,920,410,260],clicks:[80,45,43,18,12],trend:[[540,300],[610,350],[570,330],[630,360],[520,310],[690,400],[750,440]]},
month:{users:1960,viewers:1130,line:112,leads:19,sales:5,sessions:[780,490,520,220,100],clicks:[44,30,28,10,6],trend:[[310,165],[280,170],[320,190],[290,150],[350,200],[400,235],[420,250]]}};
const sources=['Threads','Instagram','Google 搜尋','直接流量','其他／未知來源'],rankRows={views:[['JET SL+',184],['MMBCU',156],['勁戰六代',132],['DRG',108],['FORCE 2.0',97]],inquiries:[['JET SL+',8],['勁戰六代',6],['MMBCU',5],['VIVA',3],['DRG',2]],favorites:[['MMBCU',35],['JET SL+',31],['DRG',24],['勁戰六代',19],['FORCE 2.0',15]],compare:[['JET SL+',26],['DRG',22],['MMBCU',19],['FORCE 2.0',14],['勁戰六代',10]]};
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n}
function empty(root,message='尚無已串接資料'){root.replaceChildren(el('div',message,'empty'))}
function row(parent,values){const tr=el('tr');values.forEach((v,i)=>tr.append(el('td',v,i?'num':'')));parent.append(tr)}
function renderRank(){const root=$('ranking');if(mode!=='demo'){empty(root,'尚未取得排行資料');return}root.replaceChildren();const factor=period==='7'?1:period==='30'?3:2;rankRows[rank].forEach(([name,n],i)=>{const r=el('div',null,'rank-row');r.append(el('span',String(i+1).padStart(2,'0'),'numrank'),el('span',name),el('strong',fmt(n*factor)));root.append(r)})}
function render(){if(mode==='import'&&imported){renderImport();return}$('ga4TrendState').textContent='GA4 待匯入';$('ga4SourceState').textContent=imported?'已匯入 · 未顯示':'待匯入';const demo=mode==='demo',d=demo?samples[period]:null;const banner=$('banner');banner.replaceChildren(el('strong',demo?'示意數據 · 非真實營運成果':'尚未串接正式資料'),document.createTextNode(demo?'｜所有數字皆為人工設計的測試資料，不代表實際訪客或成交。':'｜GA4 與 CRM 都未連線，數值以「—」表示。可切換示意模式檢查圖表。'));$('periodLabel').textContent=(period==='7'?'近 7 日':period==='30'?'近 30 日':'本月')+' · 台灣時區（正式串接時以資料來源核對）'+(demo?' · 示意資料':' · 尚未串接');
for(const id of ['users','viewers','line','leads','sales'])$(id).textContent=fmt(d?.[id]);
const trend=$('trend'),funnel=$('funnel'),channels=$('channels'),campaigns=$('campaigns'),demand=$('demand');channels.replaceChildren();campaigns.replaceChildren();if(!demo){empty(trend,'等待 GA4 流量資料');empty(funnel,'等待 GA4 與 CRM 數據');empty(demand,'等待搜尋與選車行為事件');sources.forEach(name=>row(channels,[name,'—','—','—','—']));['限時購車折價','手機支架贈品'].forEach(name=>row(campaigns,[name,'—','—','—']));renderRank();return}
const chart=el('div',null,'chart'),max=Math.max(...d.trend.flat());d.trend.forEach(([a,b],i)=>{const c=el('div',null,'col'),bars=el('div',null,'bars');for(const [n,label] of [[a,'網站使用者'],[b,'車輛瀏覽使用者']]){const bar=el('i');bar.style.height=(100*n/max)+'%';bar.title=label+'：'+n;bars.append(bar)}c.append(bars,el('small',period==='7'?'日'+(i+1):'區間'+(i+1),'muted'));chart.append(c)});trend.replaceChildren(chart);
funnel.replaceChildren();[['網站使用者',d.users],['車輛瀏覽使用者',d.viewers],['LINE 點擊使用者',d.line],['有效開發（CRM）',d.leads],['成交台數（CRM）',d.sales]].forEach(([label,n],i)=>{const r=el('div',null,'funnel-line'+(i===3?' divider':'')),track=el('div',null,'track'),fill=el('div',null,'fill');fill.style.width=Math.min(100,100*n/(i<3?d.users:Math.max(d.leads,d.sales)))+'%';track.append(fill);r.append(el('span',label),track,el('strong',fmt(n)));funnel.append(r)});sources.forEach((name,i)=>row(channels,[name,fmt(d.sessions[i]),fmt(d.clicks[i]),'—','—']));
const f=period==='7'?1:period==='30'?3:2;row(campaigns,['限時購車折價',fmt(140*f),fmt(23*f),'—']);row(campaigns,['手機支架贈品',fmt(108*f),fmt(16*f),'—']);demand.replaceChildren();[['熱門搜尋','JET SL+、MMBCU、勁戰'],['主要預算','4–6 萬'],['主要用途','日常通勤']].forEach(([label,value])=>{const r=el('div',null,'rank-row');r.append(el('span',label,'muted'),el('span',value));demand.append(r)});renderRank()}

let imported=null;
function validSnapshot(raw){
 if(typeof raw!=='string'||raw.length>150000)throw Error('報表超過大小限制');
 let s;try{s=JSON.parse(raw.trim())}catch{throw Error('請貼上完整 JSON 物件，不能包含執行紀錄的時間或標題。')}
 if(s?.schema!=='renmotor-ga4-aggregate-v1'||s.host!=='renmotor-tw.github.io'||s.timezone!=='Asia/Taipei'||!Number.isFinite(Date.parse(s.generatedAt)))throw Error('不是阿人車庫 V4.5.1 GA4 報表，或時區不符。');
 const num=n=>n===null||Number.isSafeInteger(n)&&n>=0;
 const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
 const out={generatedAt:s.generatedAt,periods:{}};
 for(const k of ['7','30','month']){
 const p=s.periods?.[k];if(!p||!date(p.start)||!date(p.end)||p.start>p.end||!['users','viewers','line'].every(f=>num(p[f]))||typeof p.limited!=='boolean'||!Array.isArray(p.days))throw Error('期間資料缺漏或數值不合法：'+k);
 const length=(Date.parse(p.end)-Date.parse(p.start))/86400000+1;
 if(length<1||length>31||k==='7'&&length!==7||k==='30'&&length!==30||k==='month'&&p.start!==p.end.slice(0,7)+'-01'||p.days.length!==length)throw Error('日期區間不正確：'+k);
 const days=p.days.map((r,i)=>{const expected=new Date(Date.parse(p.start)+i*86400000).toISOString().slice(0,10);if(r?.date!==expected||!num(r.users)||!num(r.viewers))throw Error('每日資料不完整：'+k);return {date:r.date,users:r.users,viewers:r.viewers}});
 out.periods[k]={start:p.start,end:p.end,users:p.users,viewers:p.viewers,line:p.line,limited:p.limited,days};
 }
 if(new Set(Object.values(out.periods).map(p=>p.end)).size!==1)throw Error('各報表結束日不同。');
 return out;
}
function chooseMode(v){mode=v;for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===v))}
function loadImport(raw){try{const next=validSnapshot(raw);imported=next;$('ga4Mode').disabled=false;chooseMode('import');$('ga4Text').value='';$('ga4File').value='';$('ga4Status').textContent='匯入成功 · 資料來源由你提供，仍需與 GA4 後台核對。';render()}catch(e){$('ga4Status').textContent='匯入失敗：'+e.message}}
function renderImport(){
 const d=imported.periods[period],trend=$('trend'),funnel=$('funnel');const fmtTime=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'short',timeStyle:'short'}).format(new Date(imported.generatedAt));
 $('banner').replaceChildren(el('strong','已匯入 GA4 彙總報表（待原始報表核對）'),document.createTextNode('｜僅此頁顯示，CRM 未串接。'+(d.limited?' Google 報表可能受到門檻、取樣或資料合併限制。':'')));
 $('periodLabel').textContent=d.start+' ～ '+d.end+' · Asia/Taipei · 含當日，數據可能延遲修正 · 擷取 '+fmtTime;
 for(const id of ['users','viewers','line'])$(id).textContent=fmt(d[id]);$('leads').textContent=$('sales').textContent='—';
 $('ga4TrendState').textContent='已匯入';$('ga4SourceState').textContent='已匯入';
 const chart=el('div',null,'chart daily');chart.style.setProperty('--days',String(d.days.length));const max=Math.max(1,...d.days.flatMap(r=>[r.users??0,r.viewers??0]));
 for(const r of d.days){const c=el('div',null,'col'),bars=el('div',null,'bars');for(const [v,l] of [[r.users,'活躍使用者'],[r.viewers,'車輛瀏覽使用者']]){const bar=el('i');bar.style.height=(v==null?0:100*v/max)+'%';bar.title=r.date+' '+l+'：'+fmt(v);bars.append(bar)}c.append(bars,el('small',r.date.slice(5),'muted'));chart.append(c)}
 const scroll=el('div',null,'daily-chart-scroll');scroll.append(chart);trend.replaceChildren(scroll,el('p','每日缺值不視為零；期間去重人數由 GA4 獨立查詢。','foot'));
 funnel.replaceChildren();for(const [label,value] of [['網站活躍使用者',d.users],['車輛瀏覽使用者',d.viewers],['LINE 點擊使用者',d.line],['有效開發（CRM）',null],['成交台數（CRM）',null]]){const r=el('div',null,'rank-row');r.append(el('span',label),el('strong',fmt(value)));funnel.append(r)}
 const channels=$('channels'),campaigns=$('campaigns');channels.replaceChildren();campaigns.replaceChildren();sources.forEach(name=>row(channels,[name,'—','—','—','—']));['限時購車折價','手機支架贈品'].forEach(name=>row(campaigns,[name,'—','—','—']));empty($('demand'),'V4.5.3 待串接');renderRank();
}
$('ga4Load').onclick=()=>loadImport($('ga4Text').value);
$('ga4File').onchange=async()=>{const file=$('ga4File').files?.[0];if(!file)return;if(file.size>150000){$('ga4Status').textContent='檔案過大；請選擇 V4.5.1 彙總 JSON。';return}try{loadImport(await file.text())}catch{$('ga4Status').textContent='無法讀取檔案。'}};
$('ga4Clear').onclick=()=>{imported=null;$('ga4Text').value='';$('ga4File').value='';$('ga4Mode').disabled=true;chooseMode('empty');$('ga4Status').textContent='已清除本頁匯入資料。';render()};

for(const [attr,update] of [['period',v=>period=v],['mode',v=>mode=v],['rank',v=>rank=v]])for(const b of document.querySelectorAll('[data-'+attr+']'))b.onclick=()=>{update(b.dataset[attr]);for(const x of document.querySelectorAll('[data-'+attr+']'))x.setAttribute('aria-pressed',String(x===b));render()};render();
})();