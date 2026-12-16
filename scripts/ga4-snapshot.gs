/**
 * RenMotor V4.5.1 — run privately inside your own Google Apps Script project.
 * Enable the advanced Google Analytics Data service ("AnalyticsData").
 * Set the numeric GA4 Property ID below. Do not use the G- measurement ID.
 * No credentials, customer records, Drive access, or publishing.
 */
const RENMOTOR_PROPERTY_ID = 'REPLACE_WITH_NUMERIC_PROPERTY_ID';
const RENMOTOR_HOST = 'renmotor-tw.github.io';
const RENMOTOR_TZ = 'Asia/Taipei';
function exportRenMotorSnapshot() {
  if (!/^\d+$/.test(RENMOTOR_PROPERTY_ID)) throw new Error('請先填入 GA4 數字資源 ID（不是 G- 開頭的評估 ID）。');
  const now = new Date();
  const today = Utilities.formatDate(now, RENMOTOR_TZ, 'yyyy-MM-dd');
  const back = n => { const d = new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-n);return d.toISOString().slice(0,10); };
  const windows = {'7':back(6),'30':back(29),month:today.slice(0,7)+'-01'};
  const snapshot = {schema:'renmotor-ga4-aggregate-v1',host:RENMOTOR_HOST,timezone:RENMOTOR_TZ,generatedAt:now.toISOString(),periods:{}};
  function run(start, end, dimensions, metric, event) {
    const filters=[{filter:{fieldName:'hostName',stringFilter:{matchType:'EXACT',value:RENMOTOR_HOST,caseSensitive:false}}}];
    if(event)filters.push({filter:{fieldName:'eventName',stringFilter:{matchType:'EXACT',value:event,caseSensitive:true}}});
    const request={dateRanges:[{startDate:start,endDate:end}],dimensions:dimensions.map(name=>({name})),metrics:[{name:metric}],dimensionFilter:filters.length===1?filters[0]:{andGroup:{expressions:filters}},limit:'100',returnPropertyQuota:true};
    const response=AnalyticsData.Properties.runReport(request,'properties/'+RENMOTOR_PROPERTY_ID);
    const metadata=response.metadata||{};
    if(metadata.timeZone!==RENMOTOR_TZ)throw new Error('GA4 資源時區與 Asia/Taipei 不一致，請先核對設定；未輸出報表。');
    const rows=response.rows||[];
    if((response.rowCount||0)>rows.length)throw new Error('報表未完整回傳，停止輸出。');
    const limited=!!(metadata.subjectToThresholding||metadata.dataLossFromOtherRow||(metadata.samplingMetadatas||[]).length);
    function number(row){const value=Number(row.metricValues[0].value);if(!Number.isSafeInteger(value)||value<0)throw new Error('數值格式錯誤');return value}
    return {rows:rows.map(row=>({date:dimensions.length?row.dimensionValues[0].value:null,value:number(row)})),limited};
  }
  for(const [key,start] of Object.entries(windows)){
    const users=run(start,today,[],'activeUsers');
    const viewers=run(start,today,[],'totalUsers','vehicle_detail_view');
    const line=run(start,today,[],'totalUsers','line_inquiry_click');
    const daily=run(start,today,['date'],'activeUsers');
    const dailyView=run(start,today,['date'],'totalUsers','vehicle_detail_view');
    const dailyMap=new Map(daily.rows.map(r=>[r.date,r.value])),viewMap=new Map(dailyView.rows.map(r=>[r.date,r.value]));
    const days=[];for(let dt=new Date(start+'T12:00:00Z');dt.toISOString().slice(0,10)<=today;dt.setUTCDate(dt.getUTCDate()+1)){const date=dt.toISOString().slice(0,10),k=date.replace(/-/g,'');days.push({date,users:dailyMap.get(k)??null,viewers:viewMap.get(k)??null})}
    snapshot.periods[key]={start,end:today,users:users.rows[0]?.value??null,viewers:viewers.rows[0]?.value??null,line:line.rows[0]?.value??null,days,limited:[users,viewers,line,daily,dailyView].some(r=>r.limited)};
  }
  // Copy the single JSON object from your private execution log into the preview import field.
  console.log(JSON.stringify(snapshot));
  return snapshot;
}
